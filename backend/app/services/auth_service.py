import os
import secrets
import sqlite3
import threading
import time
import uuid
import datetime
import logging
from pathlib import Path
from typing import Optional, Dict, Any
from urllib.parse import urlencode
import bcrypt
import jwt
import httpx
from dotenv import load_dotenv

logger = logging.getLogger("vidhi-auth")

# Load environment variables (never load .env in production)
backend_dir = Path(__file__).resolve().parent.parent.parent
env_path = backend_dir / ".env"
if env_path.exists() and os.getenv("ENV", "development").strip().lower() != "production":
    load_dotenv(dotenv_path=env_path, override=False)

ENV = os.getenv("ENV", "development").strip().lower()
IS_PRODUCTION = ENV == "production"

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "").strip()
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "").strip().rstrip("/")
FRONTEND_URL = os.getenv("FRONTEND_URL", "").strip().rstrip("/")

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "").strip()
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256").strip() or "HS256"
if JWT_ALGORITHM != "HS256":
    raise RuntimeError("JWT_ALGORITHM must be 'HS256'.")

if IS_PRODUCTION and (not JWT_SECRET_KEY or len(JWT_SECRET_KEY) < 32):
    raise RuntimeError(
        "JWT_SECRET_KEY must be set and at least 32 characters long when ENV=production."
    )

if not JWT_SECRET_KEY:
    # Ephemeral per-process key for local dev/tests when .env omits JWT_SECRET_KEY; never used in production.
    JWT_SECRET_KEY = secrets.token_urlsafe(32)
    logger.warning("JWT_SECRET_KEY is not set; generated an ephemeral key for non-production use.")

ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

# Server-side short-lived OAuth state store (CSRF protection, single-use, 5-minute TTL)
OAUTH_STATE_TTL_SECONDS = 300
_oauth_states: Dict[str, float] = {}
_oauth_states_lock = threading.Lock()

# Progressive per-email and per-IP failed-login lockout (in-memory)
_LOGIN_LOCKOUT_THRESHOLD = int(os.getenv("LOGIN_LOCKOUT_THRESHOLD", "5"))
_IP_LOGIN_LOCKOUT_THRESHOLD = int(os.getenv("IP_LOGIN_LOCKOUT_THRESHOLD", "12"))
_LOGIN_LOCKOUT_WINDOW_SECONDS = 900
_failed_logins: Dict[str, Dict[str, float]] = {}
_failed_ip_logins: Dict[str, Dict[str, float]] = {}
_failed_logins_lock = threading.Lock()

# Optional Cloudflare Turnstile CAPTCHA hook (disabled unless TURNSTILE_SECRET_KEY is set)
TURNSTILE_SECRET_KEY = os.getenv("TURNSTILE_SECRET_KEY", "").strip()

COMMON_WEAK_PASSWORDS = {
    "password", "password123", "12345678", "123456789", "1234567890",
    "qwerty123", "qwertyuiop", "admin123", "letmein123", "welcome123",
    "iloveyou", "abc12345", "11111111", "00000000", "vidhi123",
}


# Server-side daily Gemini API quota per user/IP (in-memory UTC day bucket)
DAILY_GEMINI_QUOTA = int(os.getenv("DAILY_GEMINI_QUOTA", "50"))
_daily_quota_counts: Dict[str, int] = {}
_daily_quota_lock = threading.Lock()


def check_and_increment_gemini_quota(subject_key: str) -> Optional[int]:
    """
    Increments daily Gemini usage for subject_key (user_id or IP).
    Returns None if within quota, or remaining seconds until UTC midnight if exceeded.
    """
    if DAILY_GEMINI_QUOTA <= 0:
        return None
    now = datetime.datetime.now(datetime.timezone.utc)
    day_str = now.strftime("%Y-%m-%d")
    bucket_key = f"{day_str}:{subject_key}"
    with _daily_quota_lock:
        # Prune old days
        stale = [k for k in _daily_quota_counts if not k.startswith(day_str + ":")]
        for k in stale:
            del _daily_quota_counts[k]
        current = _daily_quota_counts.get(bucket_key, 0)
        if current >= DAILY_GEMINI_QUOTA:
            tomorrow = (now + datetime.timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
            return max(60, int((tomorrow - now).total_seconds()))
        _daily_quota_counts[bucket_key] = current + 1
    return None


def delete_user_account(user_id: str) -> bool:
    """Deletes a user and all cascaded chat_history and saved_bookmarks rows."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def is_common_password(password: str) -> bool:
    return password.strip().lower() in COMMON_WEAK_PASSWORDS


def check_login_lockout(email: str) -> Optional[int]:
    """Returns remaining lockout seconds if the email is currently locked out, else None."""
    key = email.lower().strip()
    now = time.time()
    with _failed_logins_lock:
        rec = _failed_logins.get(key)
        if not rec:
            return None
        if now - rec["last_attempt"] > _LOGIN_LOCKOUT_WINDOW_SECONDS:
            del _failed_logins[key]
            return None
        locked_until = rec.get("locked_until", 0.0)
        if locked_until > now:
            return int(locked_until - now) + 1
    return None


def record_failed_login(email: str) -> None:
    """Records a failed login attempt and applies progressive cooldown after threshold."""
    key = email.lower().strip()
    now = time.time()
    with _failed_logins_lock:
        rec = _failed_logins.get(key)
        if not rec or (now - rec["last_attempt"] > _LOGIN_LOCKOUT_WINDOW_SECONDS):
            rec = {"count": 1, "last_attempt": now, "locked_until": 0.0}
        else:
            rec["count"] += 1
            rec["last_attempt"] = now
        if rec["count"] >= _LOGIN_LOCKOUT_THRESHOLD:
            delay = min(900, 30 * (2 ** (rec["count"] - _LOGIN_LOCKOUT_THRESHOLD)))
            rec["locked_until"] = now + delay
        _failed_logins[key] = rec


def clear_failed_logins(email: str) -> None:
    key = email.lower().strip()
    with _failed_logins_lock:
        _failed_logins.pop(key, None)


def check_ip_login_lockout(ip_address: str) -> Optional[int]:
    """Returns remaining lockout seconds if the IP has too many failed login attempts, else None."""
    key = (ip_address or "unknown").strip()
    now = time.time()
    with _failed_logins_lock:
        rec = _failed_ip_logins.get(key)
        if not rec:
            return None
        if now - rec["last_attempt"] > _LOGIN_LOCKOUT_WINDOW_SECONDS:
            del _failed_ip_logins[key]
            return None
        locked_until = rec.get("locked_until", 0.0)
        if locked_until > now:
            return int(locked_until - now) + 1
    return None


def record_ip_failed_login(ip_address: str) -> None:
    """Records a failed login attempt by IP and applies progressive cooldown after threshold."""
    key = (ip_address or "unknown").strip()
    now = time.time()
    with _failed_logins_lock:
        rec = _failed_ip_logins.get(key)
        if not rec or (now - rec["last_attempt"] > _LOGIN_LOCKOUT_WINDOW_SECONDS):
            rec = {"count": 1, "last_attempt": now, "locked_until": 0.0}
        else:
            rec["count"] += 1
            rec["last_attempt"] = now
        if rec["count"] >= _IP_LOGIN_LOCKOUT_THRESHOLD:
            delay = min(900, 30 * (2 ** (rec["count"] - _IP_LOGIN_LOCKOUT_THRESHOLD)))
            rec["locked_until"] = now + delay
        _failed_ip_logins[key] = rec


async def verify_turnstile_token(token: Optional[str], remote_ip: Optional[str] = None) -> bool:
    """Verifies Cloudflare Turnstile token if TURNSTILE_SECRET_KEY is configured; no-op otherwise."""
    secret = os.getenv("TURNSTILE_SECRET_KEY", "").strip()
    if not secret:
        return True
    if not token or not token.strip():
        return False
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.post(
                "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                data={"secret": secret, "response": token.strip(), "remoteip": remote_ip or ""},
            )
            return resp.status_code == 200 and bool(resp.json().get("success"))
    except Exception as e:
        logger.warning(f"Turnstile verification error: {e}")
        return False


def create_oauth_state() -> str:
    """Generates a cryptographically random OAuth state and stores it with a short TTL."""
    state = secrets.token_urlsafe(32)
    now = time.time()
    with _oauth_states_lock:
        expired = [k for k, exp in _oauth_states.items() if exp <= now]
        for k in expired:
            del _oauth_states[k]
        _oauth_states[state] = now + OAUTH_STATE_TTL_SECONDS
    return state


def validate_and_consume_oauth_state(state: Optional[str]) -> bool:
    """Validates and consumes a single-use OAuth state token."""
    if not state or not isinstance(state, str):
        return False
    now = time.time()
    with _oauth_states_lock:
        expired = [k for k, exp in _oauth_states.items() if exp <= now]
        for k in expired:
            del _oauth_states[k]
        expires_at = _oauth_states.pop(state, None)
    return expires_at is not None and expires_at > now


def is_google_oauth_configured() -> bool:
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI", "").strip()
    return bool(
        client_id
        and client_secret
        and redirect_uri
        and "your_google_client_id" not in client_id
        and "your_google_client_secret" not in client_secret
    )

# Database path
project_root = backend_dir.parent
DB_DIR = project_root / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DB_DIR / "users.db"


def get_db_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.row_factory = sqlite3.Row
    return conn


import json

def init_user_db():
    """
    Initializes SQLite users, chat_history, and saved_bookmarks tables.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            picture TEXT,
            password_hash TEXT,
            provider TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            short_answer TEXT,
            language TEXT NOT NULL,
            grounding_tag TEXT,
            sources_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS saved_bookmarks (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            short_answer TEXT,
            language TEXT NOT NULL,
            grounding_tag TEXT,
            sources_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(user_id, question)
        )
    """)
    conn.commit()
    conn.close()
    logger.info(f"User database and tables initialized at: {DB_PATH}")


# Initialize DB on module load
init_user_db()


def hash_password(password: str) -> str:
    """
    Hashes a plaintext password using bcrypt with salt rounds.
    Clamps UTF-8 byte length to <= 72 bytes to adhere to bcrypt specification.
    """
    pw_bytes = password.encode("utf-8")[:72]
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(pw_bytes, salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies a plaintext password against its bcrypt hash.
    """
    try:
        pw_bytes = plain_password.encode("utf-8")[:72]
        return bcrypt.checkpw(pw_bytes, hashed_password.encode("utf-8"))
    except Exception as e:
        logger.error(f"Password verification error: {e}")
        return False


def create_access_token(user_data: Dict[str, Any], expires_delta: Optional[datetime.timedelta] = None) -> str:
    """
    Creates a signed JWT access token with iat and exp claims.
    """
    now = datetime.datetime.now(datetime.timezone.utc)
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode = {
        "sub": user_data["id"],
        "email": user_data["email"],
        "name": user_data.get("name", ""),
        "picture": user_data.get("picture", ""),
        "provider": user_data.get("provider", "email"),
        "iat": now,
        "exp": expire,
    }

    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt


def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Decodes and validates a JWT access token, enforcing HS256 and required claims (exp, iat, sub).
    """
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["exp", "iat", "sub"]},
        )
        return payload
    except Exception as e:
        logger.warning(f"Invalid or expired JWT token: {e}")
        return None


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None


def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None


def create_user(email: str, name: str, password: Optional[str] = None, picture: Optional[str] = None, provider: str = "email") -> Dict[str, Any]:
    """
    Creates a new user record in SQLite.
    """
    user_id = str(uuid.uuid4())
    email_clean = email.lower().strip()
    password_hash = hash_password(password) if password else None
    
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cursor.execute("""
        INSERT INTO users (id, email, name, picture, password_hash, provider, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (user_id, email_clean, name, picture, password_hash, provider, now, now))
    conn.commit()
    conn.close()

    return {
        "id": user_id,
        "email": email_clean,
        "name": name,
        "picture": picture,
        "provider": provider,
        "created_at": now
    }


def update_google_user(email: str, name: str, picture: Optional[str] = None) -> Dict[str, Any]:
    """
    Updates or inserts a Google OAuth user.
    """
    existing = get_user_by_email(email)
    if existing:
        conn = get_db_connection()
        cursor = conn.cursor()
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        cursor.execute("""
            UPDATE users SET name = ?, picture = ?, updated_at = ? WHERE email = ?
        """, (name, picture or existing.get("picture"), now, email.lower().strip()))
        conn.commit()
        conn.close()
        return get_user_by_email(email)
    else:
        return create_user(email=email, name=name, picture=picture, provider="google")


def get_google_auth_url() -> str:
    """
    Generates the Google OAuth authorization URL using GOOGLE_REDIRECT_URI from environment
    and a cryptographically random, short-lived server-side state token.
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    target_redirect = os.getenv("GOOGLE_REDIRECT_URI", "").strip().rstrip("/")
    if not target_redirect:
        raise ValueError("GOOGLE_REDIRECT_URI is not configured on the server.")

    state_param = create_oauth_state()
    params = urlencode({
        "client_id": client_id,
        "redirect_uri": target_redirect,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "select_account",
        "state": state_param,
    })
    return f"https://accounts.google.com/o/oauth2/v2/auth?{params}"


async def verify_google_id_token(id_token: str) -> Optional[Dict[str, Any]]:
    """
    Verifies a Google ID token using Google's tokeninfo API endpoint.
    Strictly enforces audience (aud == GOOGLE_CLIENT_ID), issuer, and email_verified.
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    if not client_id:
        logger.error("GOOGLE_CLIENT_ID is not configured; rejecting Google ID token.")
        return None
    if not id_token or not id_token.strip():
        return None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": id_token.strip()},
            )
            if resp.status_code != 200:
                logger.error(f"Google token verification failed: {resp.status_code}")
                return None

            data = resp.json()
            if data.get("aud") != client_id:
                logger.warning("Google token audience mismatch; rejecting token.")
                return None

            issuer = data.get("iss", "")
            if issuer and issuer not in {"accounts.google.com", "https://accounts.google.com"}:
                logger.warning("Google token issuer mismatch; rejecting token.")
                return None

            if str(data.get("email_verified", "")).lower() != "true":
                logger.warning("Google account email is not verified; rejecting token.")
                return None

            return data
    except Exception as e:
        logger.error(f"Error during Google ID token verification: {e}")
        return None


async def exchange_google_code_for_user(code: str) -> Optional[Dict[str, Any]]:
    """
    Exchanges authorization code for Google userinfo using GOOGLE_REDIRECT_URI from environment.
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    target_redirect = os.getenv("GOOGLE_REDIRECT_URI", "").strip().rstrip("/")

    if not client_id or not client_secret or not target_redirect:
        logger.error("GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REDIRECT_URI not configured.")
        return None

    logger.info(f"Exchanging Google OAuth code with redirect_uri: {target_redirect}")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # 1. Exchange code for tokens
            token_resp = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code": code,
                    "client_id": client_id,
                    "client_secret": client_secret,
                    "redirect_uri": target_redirect,
                    "grant_type": "authorization_code",
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )

            if token_resp.status_code != 200:
                logger.error(f"Failed to exchange Google code: {token_resp.status_code} {token_resp.text}")
                return None

            tokens = token_resp.json()
            access_token = tokens.get("access_token")

            # 2. Fetch User Profile
            user_resp = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {access_token}"}
            )

            if user_resp.status_code != 200:
                logger.error(f"Failed to fetch Google user profile: {user_resp.status_code}")
                return None

            profile = user_resp.json()
            if profile.get("email_verified") is not True:
                logger.warning("Google OAuth userinfo email is not verified; rejecting sign-in.")
                return None

            return profile

    except Exception as e:
        logger.error(f"Error during Google OAuth exchange: {e}", exc_info=True)
        return None


# ================================================================
# User History Data Access
# ================================================================

def add_chat_history_entry(
    user_id: str,
    question: str,
    answer: str,
    short_answer: Optional[str],
    language: str,
    grounding_tag: Optional[str],
    sources: Optional[list] = None
) -> Dict[str, Any]:
    entry_id = str(uuid.uuid4())
    sources_json = json.dumps(sources or [])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO chat_history (id, user_id, question, answer, short_answer, language, grounding_tag, sources_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (entry_id, user_id, question, answer, short_answer or "", language, grounding_tag or "", sources_json, now))
    conn.commit()
    conn.close()

    return {
        "id": entry_id,
        "user_id": user_id,
        "question": question,
        "answer": answer,
        "short_answer": short_answer,
        "language": language,
        "grounding_tag": grounding_tag,
        "sources": sources or [],
        "created_at": now
    }


def get_user_chat_history(user_id: str, limit: int = 50) -> list:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM chat_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?
    """, (user_id, limit))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        d = dict(r)
        try:
            d["sources"] = json.loads(d.get("sources_json") or "[]")
        except Exception:
            d["sources"] = []
        results.append(d)
    return results


def get_user_chat_history_item(user_id: str, history_id: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM chat_history WHERE id = ? AND user_id = ?", (history_id, user_id))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    try:
        d["sources"] = json.loads(d.get("sources_json") or "[]")
    except Exception:
        d["sources"] = []
    return d


def clear_user_chat_history(user_id: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM chat_history WHERE user_id = ?", (user_id,))
    conn.commit()
    conn.close()
    return True


def delete_user_chat_history_item(user_id: str, history_id: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM chat_history WHERE id = ? AND user_id = ?", (history_id, user_id))
    affected = cursor.rowcount
    conn.commit()
    conn.close()
    return affected > 0


# ================================================================
# User Bookmarks Data Access
# ================================================================

def add_user_bookmark(
    user_id: str,
    question: str,
    answer: str,
    short_answer: Optional[str],
    language: str,
    grounding_tag: Optional[str],
    sources: Optional[list] = None
) -> Dict[str, Any]:
    bookmark_id = str(uuid.uuid4())
    sources_json = json.dumps(sources or [])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()

    conn = get_db_connection()
    cursor = conn.cursor()
    # Replace/Insert on duplicate question for the user
    cursor.execute("""
        INSERT INTO saved_bookmarks (id, user_id, question, answer, short_answer, language, grounding_tag, sources_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, question) DO UPDATE SET
            answer = excluded.answer,
            short_answer = excluded.short_answer,
            language = excluded.language,
            grounding_tag = excluded.grounding_tag,
            sources_json = excluded.sources_json,
            created_at = excluded.created_at
    """, (bookmark_id, user_id, question, answer, short_answer or "", language, grounding_tag or "", sources_json, now))
    conn.commit()
    conn.close()

    return {
        "id": bookmark_id,
        "user_id": user_id,
        "question": question,
        "answer": answer,
        "short_answer": short_answer,
        "language": language,
        "grounding_tag": grounding_tag,
        "sources": sources or [],
        "created_at": now
    }


def get_user_bookmarks(user_id: str) -> list:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM saved_bookmarks WHERE user_id = ? ORDER BY created_at DESC
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        d = dict(r)
        try:
            d["sources"] = json.loads(d.get("sources_json") or "[]")
        except Exception:
            d["sources"] = []
        results.append(d)
    return results


def delete_user_bookmark(user_id: str, bookmark_id: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM saved_bookmarks WHERE id = ? AND user_id = ?", (bookmark_id, user_id))
    affected = cursor.rowcount
    conn.commit()
    conn.close()
    return affected > 0
