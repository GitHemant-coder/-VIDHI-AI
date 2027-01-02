import io
import logging
import os
import re
import sys
from pathlib import Path
from typing import List, Optional, Dict, Any

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

import pypdf
from fastapi import FastAPI, HTTPException, Depends, Header, Request, status, UploadFile, File, Query, Form
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from pydantic import BaseModel, Field, field_validator
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.services.retriever import search_legal_sections
from app.services.bnss_retriever import retrieve_bnss
from app.services.bsa_retriever import retrieve_bsa
from app.services.query_scope import classify_query_scope, get_scope_response_message
from app.services.legacy_law_mapper import detect_legacy_law_reference
from app.services.draft_service import (
    ALLOWED_DRAFT_TYPES,
    DRAFT_TITLES,
    generate_draft_text,
    render_draft_pdf,
)
from app.services.notice_service import (
    ALLOWED_NOTICE_EXTENSIONS,
    MIME_BY_EXT,
    validate_notice_magic_bytes,
    analyze_uploaded_notice,
    answer_notice_question,
)
from app.services.gemini_service import (
    gemini_health, 
    generate_legal_answer_pipeline,
    generate_legal_answer_with_summaries,
    analyze_uploaded_legal_document
)
from app.services.auth_service import (
    ENV,
    IS_PRODUCTION,
    FRONTEND_URL,
    GOOGLE_REDIRECT_URI,
    is_google_oauth_configured,
    validate_and_consume_oauth_state,
    is_common_password,
    check_login_lockout,
    record_failed_login,
    clear_failed_logins,
    check_ip_login_lockout,
    record_ip_failed_login,
    verify_turnstile_token,
    check_and_increment_gemini_quota,
    delete_user_account,
    get_google_auth_url,
    verify_google_id_token,
    exchange_google_code_for_user,
    update_google_user,
    get_user_by_email,
    get_user_by_id,
    create_user,
    verify_password,
    create_access_token,
    verify_access_token,
    GOOGLE_CLIENT_ID,
    add_chat_history_entry,
    get_user_chat_history,
    get_user_chat_history_item,
    delete_user_chat_history_item,
    clear_user_chat_history,
    add_user_bookmark,
    get_user_bookmarks,
    delete_user_bookmark
)
from app.services.bns_explorer_service import (
    get_bns_sections,
    get_bns_section_by_number,
    get_total_bns_sections_count
)
from app.services.bnss_explorer_service import (
    get_bnss_sections,
    get_bnss_section_by_number,
    get_total_bnss_sections_count
)
from app.services.bsa_explorer_service import (
    get_bsa_sections,
    get_bsa_section_by_number,
    get_total_bsa_sections_count
)
from app.services.bns_comparison_service import (
    compare_sections,
    BnsSectionNotFoundError
)
from app.services.case_library_service import case_repository, LEGAL_DOCUMENTS_DIR
from app.services.efir_service import (
    EFIRInputData,
    EFIRAnalysisResult,
    EFIRDraftRequest,
    EFIRDraftResponse,
    FilingGuidanceStep,
    analyze_efir_incident,
    generate_efir_draft,
    get_official_filing_guidance
)
from app.services.criminal_case_analyzer import (
    CaseAnalysisRequest,
    CaseAnalysisResponse,
    analyze_criminal_case
)
from app.services.timeline_service import (
    TimelineResult,
    TimelineProvisionsRequest,
    TimelineProvisionsResponse,
    extract_text_from_file_bytes,
    extract_timeline_with_gemini,
    retrieve_timeline_legal_provisions,
    MAX_FILE_SIZE_BYTES,
    SUPPORTED_EXTENSIONS
)

from contextlib import asynccontextmanager
import time
from app.services.embedding_service import get_embedding_service
from app.services.vector_store import (
    get_legal_sections_collection,
    DEFAULT_COLLECTION_NAME,
    BNSS_COLLECTION_NAME,
    BSA_COLLECTION_NAME,
    CONSTITUTION_COLLECTION_NAME
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("vidhi-backend")

# ================================================================
# Rate Limiter Setup (configurable via env, proxy-aware for Render)
# ================================================================
def get_client_ip(request: Request) -> str:
    """Extracts the real client IP behind reverse proxies (e.g. Render) safely."""
    forwarded_for = request.headers.get("x-forwarded-for", "").strip()
    if forwarded_for:
        first_ip = forwarded_for.split(",")[0].strip()
        if first_ip:
            return first_ip
    real_ip = request.headers.get("x-real-ip", "").strip()
    if real_ip:
        return real_ip
    return get_remote_address(request)


RATE_LIMIT_DEFAULT = os.getenv("RATE_LIMIT_DEFAULT", "200/minute")
RATE_LIMIT_LOGIN = os.getenv("RATE_LIMIT_LOGIN", "5/minute;20/hour")
RATE_LIMIT_REGISTER = os.getenv("RATE_LIMIT_REGISTER", "3/minute;10/hour")
RATE_LIMIT_OAUTH = os.getenv("RATE_LIMIT_OAUTH", "10/minute;30/hour")
RATE_LIMIT_ASK = os.getenv("RATE_LIMIT_ASK", "20/minute;100/hour")
RATE_LIMIT_ACCOUNT_DELETE = os.getenv("RATE_LIMIT_ACCOUNT_DELETE", "3/hour")

limiter = Limiter(key_func=get_client_ip, default_limits=[RATE_LIMIT_DEFAULT])

# ================================================================
# Security Configuration from Environment
# ================================================================
ENABLE_DOCS = (not IS_PRODUCTION) and (os.getenv("ENABLE_DOCS", "true").lower() == "true")

_raw_origins = os.getenv("CORS_ORIGINS") or os.getenv("ALLOWED_ORIGINS", "")
CORS_ORIGINS: List[str] = [
    o.strip().rstrip("/")
    for o in _raw_origins.split(",")
    if o.strip() and o.strip() != "*"
]

MAX_JSON_BODY_BYTES = int(os.getenv("MAX_JSON_BODY_BYTES", str(1 * 1024 * 1024)))       # 1 MB
MAX_UPLOAD_BODY_BYTES = int(os.getenv("MAX_UPLOAD_BODY_BYTES", str(10 * 1024 * 1024))) # 10 MB

# Allowed languages for API requests
ALLOWED_LANGUAGES = {"en", "hi", "mr"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Pre-warm Embedding service and ChromaDB collections at startup to prevent query cold-start delays
    logger.info("Initializing VIDHI application: pre-warming embedding service and collections...")
    t0 = time.perf_counter()
    try:
        get_embedding_service()
        get_legal_sections_collection(collection_name=DEFAULT_COLLECTION_NAME)
        get_legal_sections_collection(collection_name=BNSS_COLLECTION_NAME)
        get_legal_sections_collection(collection_name=BSA_COLLECTION_NAME)
        get_legal_sections_collection(collection_name=CONSTITUTION_COLLECTION_NAME)
        logger.info(f"Startup pre-warming complete in {time.perf_counter() - t0:.3f}s. All models and ChromaDB collections ready.")
    except Exception as e:
        logger.warning(f"Startup pre-warming encountered a non-fatal error: {e}")
    yield


# Initialize FastAPI Application — Swagger docs gated by ENABLE_DOCS env var
app = FastAPI(
    title="VIDHI – AI Legal Assistant API",
    description="Backend API for AI Legal Assistant specializing in Indian Criminal Law (BNS, BNSS, BSA, Constitution)",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if ENABLE_DOCS else None,
    redoc_url="/redoc" if ENABLE_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_DOCS else None,
)

# ── Rate Limiter ──────────────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# ── Security Headers Middleware ───────────────────────────────────
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        if request.url.path.startswith("/api/auth"):
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
            response.headers["Pragma"] = "no-cache"
        # Send HSTS when running over HTTPS (direct or behind Render reverse proxy)
        forwarded_proto = request.headers.get("x-forwarded-proto", "").lower()
        if request.url.scheme == "https" or forwarded_proto == "https":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


# ── Request Body Size Limit Middleware ────────────────────────────
class RequestSizeLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                size = int(content_length)
            except ValueError:
                return JSONResponse(status_code=400, content={"detail": "Invalid Content-Length header."})
            content_type = request.headers.get("content-type", "").lower()
            limit = MAX_UPLOAD_BODY_BYTES if "multipart/form-data" in content_type else MAX_JSON_BODY_BYTES
            if size > limit:
                return JSONResponse(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    content={"detail": "Request payload too large."}
                )
        return await call_next(request)


app.add_middleware(RequestSizeLimitMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

# ── CORS — explicit origins only, no wildcard ─────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)


# ── Global Exception Handler ──────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled server error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"}
    )


# ================================================================
# Pydantic Schemas
# ================================================================

class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500, description="Legal search query in English, Hindi, or Marathi")
    top_k: Optional[int] = Field(5, ge=1, le=20, description="Maximum number of sections to retrieve")


class SectionResult(BaseModel):
    section: str = Field(..., description="BNS section number (e.g. 103)")
    title: str = Field(..., description="Section title (e.g. Punishment for murder.)")
    chapter: str = Field(..., description="Chapter number and name")
    content: str = Field(..., description="Full verified statutory text of the section")
    distance: float = Field(..., description="Embedding semantic vector distance (lower is more relevant)")
    act: str = Field("Bharatiya Nyaya Sanhita, 2023", description="Act name")
    source_pages: Optional[List[int]] = Field(None, description="PDF page numbers")


class SearchResponse(BaseModel):
    query: str
    total_results: int
    results: List[SectionResult]


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000, description="Legal question in English, Hindi, or Marathi")
    language: Optional[str] = Field("en", description="Target response language: 'en', 'hi', or 'mr'")

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: Optional[str]) -> str:
        if v is None:
            return "en"
        if v.lower() not in ALLOWED_LANGUAGES:
            raise ValueError(f"Invalid language '{v}'. Allowed values: en, hi, mr")
        return v.lower()


class SourceSection(BaseModel):
    section_number: str = Field(..., description="Section number")
    section_title: str = Field(..., description="Section title")
    chapter: str = Field(..., description="Chapter number and name")
    content: str = Field(..., description="Full statutory text of the section")
    act: str = Field("BNS", description="Normalized act code: BNS, BNSS, BSA, or CONSTITUTION")
    act_name: Optional[str] = Field(None, description="Full Act name")
    section: Optional[str] = Field(None, description="Exact section number")
    title: Optional[str] = Field(None, description="Section title")
    summary: Optional[str] = Field(None, description="Concise 1-2 line plain-language answer")
    source_pages: Optional[List[int]] = Field(None, description="PDF gazette page numbers")
    relevance_score: float = Field(..., description="Semantic similarity score (lower = more relevant)")


class LegacyMapping(BaseModel):
    old_act: str
    old_section: str
    new_act: str
    new_section: str
    new_title: Optional[str] = ""
    change_note: str


class AskResponse(BaseModel):
    question: str
    answer: str
    short_answer: Optional[str] = ""
    language: str = "en"
    grounding_tag: str = "Source: BNS 2023 • Document Grounded"
    sources: List[SourceSection] = []
    gemini_used: bool = True
    disclaimer: str = (
        "VIDHI provides informational legal assistance grounded strictly in provided legal documents "
        "(Bharatiya Nyaya Sanhita, 2023 and Bharatiya Nagarik Suraksha Sanhita, 2023) and is not a substitute for professional legal advice."
    )
    scope: str = "bns"
    legacy_mapping: Optional[LegacyMapping] = None


class ScopeRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000, description="Legal question")
    language: Optional[str] = Field("en", description="Target response language")

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: Optional[str]) -> str:
        if v is None:
            return "en"
        if v.lower() not in ALLOWED_LANGUAGES:
            raise ValueError(f"Invalid language '{v}'. Allowed values: en, hi, mr")
        return v.lower()


class ScopeCheckResponse(BaseModel):
    question: str
    scope: str
    act_name: str
    reason: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    picture: Optional[str] = None
    provider: str
    created_at: Optional[str] = None


class AuthResponse(BaseModel):
    user: UserResponse
    token: str
    token_type: str = "Bearer"


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255, description="User email address")
    name: str = Field(..., min_length=2, max_length=100, description="Full name")
    password: str = Field(..., min_length=8, max_length=72, description="Password (8-72 chars)")
    turnstile_token: Optional[str] = Field(None, description="Optional Cloudflare Turnstile token")

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if is_common_password(v):
            raise ValueError("This password is too common. Please choose a stronger password.")
        return v


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255, description="User email address")
    password: str = Field(..., min_length=1, max_length=72, description="Password")
    turnstile_token: Optional[str] = Field(None, description="Optional Cloudflare Turnstile token")


class GoogleCodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=2048, description="Google OAuth authorization code")
    state: str = Field(..., min_length=1, max_length=512, description="OAuth CSRF state parameter")


class GoogleTokenRequest(BaseModel):
    id_token: str = Field(..., description="Google ID Token")


class BookmarkCreateRequest(BaseModel):
    question: str = Field(..., description="Legal question")
    answer: str = Field(..., description="Legal answer text")
    short_answer: Optional[str] = Field("", description="Short answer summary")
    language: str = Field("en", description="Answer language")
    grounding_tag: Optional[str] = Field("", description="Grounding source tag")
    sources: Optional[List[Dict[str, Any]]] = Field([], description="List of cited statutory sources")


class DocumentAnalysisResponse(BaseModel):
    filename: str
    file_size_bytes: int
    extracted_character_count: int
    analysis: str
    disclaimer: str = (
        "Uploaded Document Analysis • Note: This is an analytical review of user-uploaded text, "
        "not an official statutory publication or government gazette."
    )


# ================================================================
# Authentication Dependency
# ================================================================

def get_current_user(authorization: Optional[str] = Header(None)) -> UserResponse:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization Header",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization Header Format. Use 'Bearer <token>'",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = parts[1]
    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    user = get_user_by_id(user_id) if user_id else None
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User associated with token not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        picture=user.get("picture"),
        provider=user.get("provider", "email"),
        created_at=user.get("created_at")
    )


def get_current_user_optional(authorization: Optional[str] = Header(None)) -> Optional[UserResponse]:
    if not authorization:
        return None
    try:
        parts = authorization.split()
        if len(parts) == 2 and parts[0].lower() == "bearer":
            payload = verify_access_token(parts[1])
            if payload and payload.get("sub"):
                user = get_user_by_id(payload["sub"])
                if user:
                    return UserResponse(
                        id=user["id"],
                        email=user["email"],
                        name=user["name"],
                        picture=user.get("picture"),
                        provider=user.get("provider", "email"),
                        created_at=user.get("created_at")
                    )
    except Exception:
        pass
    return None


# ================================================================
# General & Health Endpoints
# ================================================================

@app.get("/")
def read_root():
    return {
        "message": "Welcome to VIDHI – AI-Powered Criminal Law Assistant API",
        "status": "operational"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "AI Legal Assistant backend is running",
        "corpus": "Bharatiya Nyaya Sanhita, 2023 (358 sections)",
        "vector_store": "ChromaDB",
        "auth": "Google OAuth2 + JWT Active"
    }


@app.get("/api/gemini/health")
def gemini_health_check():
    """
    Returns Gemini API configuration status (key presence only — never the key itself).
    Zero cost: no Gemini API call is made.
    """
    return gemini_health()


# ================================================================
# Authentication Endpoints
# ================================================================

@app.get("/api/auth/google/url")
@limiter.limit(RATE_LIMIT_OAUTH)
def get_google_login_url(request: Request):
    """
    Returns Google OAuth2 authorization URL with server-controlled redirect_uri and CSRF state.
    """
    is_configured = is_google_oauth_configured()
    if not is_configured:
        return {
            "url": "",
            "client_id": GOOGLE_CLIENT_ID,
            "is_configured": False
        }
    auth_url = get_google_auth_url()
    return {
        "url": auth_url,
        "client_id": GOOGLE_CLIENT_ID,
        "is_configured": True
    }


@app.post("/api/auth/google/callback", response_model=AuthResponse)
@limiter.limit(RATE_LIMIT_OAUTH)
async def google_oauth_callback(request: Request, req: GoogleCodeRequest):
    """
    Validates OAuth CSRF state, exchanges Google authorization code for tokens,
    extracts user info, and returns a VIDHI JWT session token.
    """
    if not validate_and_consume_oauth_state(req.state):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OAuth state. Please try signing in again."
        )

    user_info = await exchange_google_code_for_user(req.code)
    if not user_info:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to authenticate with Google. Please try again."
        )
    
    email = user_info.get("email")
    name = user_info.get("name") or email.split("@")[0]
    picture = user_info.get("picture")

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not provide a verified email address."
        )

    user = update_google_user(email=email, name=name, picture=picture)
    token = create_access_token(user)

    return AuthResponse(
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            provider=user.get("provider", "google"),
            created_at=user.get("created_at")
        ),
        token=token
    )


@app.post("/api/auth/google/token", response_model=AuthResponse)
@limiter.limit(RATE_LIMIT_OAUTH)
async def google_token_login(request: Request, req: GoogleTokenRequest):
    """
    Direct Google ID token verification (for Google One Tap / SDK sign-in).
    """
    token_info = await verify_google_id_token(req.id_token)
    if not token_info or not token_info.get("email"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token"
        )
    
    email = token_info.get("email")
    name = token_info.get("name") or email.split("@")[0]
    picture = token_info.get("picture")

    user = update_google_user(email=email, name=name, picture=picture)
    token = create_access_token(user)

    return AuthResponse(
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            provider=user.get("provider", "google"),
            created_at=user.get("created_at")
        ),
        token=token
    )


@app.post("/api/auth/register", response_model=AuthResponse)
@limiter.limit(RATE_LIMIT_REGISTER)
async def register_user(request: Request, req: RegisterRequest):
    """
    Register a new user with email, name, and password.
    """
    client_ip = get_client_ip(request)
    if not await verify_turnstile_token(req.turnstile_token, client_ip):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CAPTCHA verification failed. Please try again."
        )

    existing = get_user_by_email(req.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please log in."
        )
    
    user = create_user(
        email=req.email,
        name=req.name,
        password=req.password,
        provider="email"
    )
    token = create_access_token(user)

    return AuthResponse(
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            provider=user.get("provider", "email"),
            created_at=user.get("created_at")
        ),
        token=token
    )


@app.post("/api/auth/login", response_model=AuthResponse)
@limiter.limit(RATE_LIMIT_LOGIN)
async def login_user(request: Request, req: LoginRequest):
    """
    Log in an existing user with email and password.
    """
    client_ip = get_client_ip(request)
    if not await verify_turnstile_token(req.turnstile_token, client_ip):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CAPTCHA verification failed. Please try again."
        )

    ip_lockout = check_ip_login_lockout(client_ip)
    if ip_lockout:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Too many failed login attempts from this network. Please wait {ip_lockout} seconds.",
            headers={"Retry-After": str(ip_lockout)}
        )

    lockout_remaining = check_login_lockout(req.email)
    if lockout_remaining:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Too many failed login attempts. Please wait {lockout_remaining} seconds before trying again.",
            headers={"Retry-After": str(lockout_remaining)}
        )

    user = get_user_by_email(req.email)
    if not user:
        record_failed_login(req.email)
        record_ip_failed_login(client_ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.get("password_hash"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account was registered via Google Sign-In. Please click 'Continue with Google'."
        )

    if not verify_password(req.password, user["password_hash"]):
        record_failed_login(req.email)
        record_ip_failed_login(client_ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    clear_failed_logins(req.email)
    token = create_access_token(user)
    return AuthResponse(
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            provider=user.get("provider", "email"),
            created_at=user.get("created_at")
        ),
        token=token
    )


@app.get("/api/auth/me", response_model=UserResponse)
def get_current_user_profile(user: UserResponse = Depends(get_current_user)):
    """
    Returns the authenticated user's profile info.
    """
    return user


@app.delete("/api/auth/me")
@limiter.limit(RATE_LIMIT_ACCOUNT_DELETE)
def delete_current_user_account(request: Request, user: UserResponse = Depends(get_current_user)):
    """
    Permanently deletes the authenticated user's account, chat history, and bookmarks (DPDP Act 2023).
    """
    deleted = delete_user_account(user.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User account not found.")
    return {"message": "Your account and all associated data have been permanently deleted."}


@app.post("/api/auth/logout")
def logout_user():
    """
    Logout endpoint.
    """
    return {"message": "Logged out successfully"}


# ================================================================
# User Chat History Endpoints
# ================================================================

@app.get("/api/history")
def list_history(user: UserResponse = Depends(get_current_user)):
    """
    Returns user's question and answer history.
    """
    return get_user_chat_history(user.id)


@app.get("/api/history/{history_id}")
def get_history_item(history_id: str, user: UserResponse = Depends(get_current_user)):
    """
    Returns single history entry ensuring user ownership.
    """
    item = get_user_chat_history_item(user.id, history_id)
    if not item:
        raise HTTPException(status_code=404, detail="History entry not found")
    return item


@app.delete("/api/history")
def clear_history(user: UserResponse = Depends(get_current_user)):
    """
    Clears all chat history for the authenticated user.
    """
    clear_user_chat_history(user.id)
    return {"message": "Chat history cleared successfully"}


@app.delete("/api/history/{history_id}")
def delete_history_item(history_id: str, user: UserResponse = Depends(get_current_user)):
    """
    Deletes single history entry ensuring user ownership.
    """
    success = delete_user_chat_history_item(user.id, history_id)
    if not success:
        raise HTTPException(status_code=404, detail="History entry not found or unauthorized")
    return {"message": "History entry deleted successfully"}


# ================================================================
# User Bookmarks Endpoints
# ================================================================

@app.get("/api/bookmarks")
def list_bookmarks(user: UserResponse = Depends(get_current_user)):
    """
    Returns user's saved/bookmarked legal answers.
    """
    return get_user_bookmarks(user.id)


@app.post("/api/bookmarks")
def save_bookmark(req: BookmarkCreateRequest, user: UserResponse = Depends(get_current_user)):
    """
    Saves a legal answer to user's bookmarks.
    """
    return add_user_bookmark(
        user_id=user.id,
        question=req.question,
        answer=req.answer,
        short_answer=req.short_answer,
        language=req.language,
        grounding_tag=req.grounding_tag,
        sources=req.sources
    )


@app.delete("/api/bookmarks/{bookmark_id}")
def remove_bookmark(bookmark_id: str, user: UserResponse = Depends(get_current_user)):
    """
    Removes a bookmarked legal answer.
    """
    success = delete_user_bookmark(user.id, bookmark_id)
    if not success:
        raise HTTPException(status_code=404, detail="Bookmark not found or unauthorized")
    return {"message": "Bookmark removed successfully"}


# ================================================================
# Document Upload & Legal Analysis Endpoint
# ================================================================

@app.post("/api/documents/analyze", response_model=DocumentAnalysisResponse)
@limiter.limit("10/minute")
async def analyze_document(
    request: Request,
    file: UploadFile = File(...),
    user: UserResponse = Depends(get_current_user)
):
    """
    Uploads and analyzes a user-supplied legal document (PDF / TXT, max 5MB).
    Extracts text and performs structured legal intelligence review via Gemini.
    """
    raw_filename = file.filename or "uploaded_document"
    clean_base = Path(raw_filename).name
    # Sanitize filename against path traversal and dangerous characters
    safe_filename = re.sub(r'[^\w\.-]', '_', clean_base)
    if not safe_filename:
        safe_filename = "uploaded_document"

    ext = Path(safe_filename).suffix.lower()
    allowed_exts = {".pdf", ".txt"}
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed formats: PDF (.pdf) and Plain Text (.txt)."
        )

    # Safe chunked read to prevent memory exhaustion
    max_size = 5 * 1024 * 1024  # 5 MB
    chunk_size = 1024 * 512      # 512 KB
    content = bytearray()
    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
        content.extend(chunk)
        if len(content) > max_size:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 5MB limit. Please upload a smaller document."
            )

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    extracted_text = ""
    raw_bytes = bytes(content)
    if ext == ".pdf":
        if not raw_bytes.lstrip()[:5].startswith(b"%PDF-"):
            raise HTTPException(status_code=400, detail="Invalid PDF file signature.")
        try:
            reader = pypdf.PdfReader(io.BytesIO(raw_bytes))
            max_pages = int(os.getenv("MAX_PDF_PAGES", "50"))
            if len(reader.pages) > max_pages:
                raise HTTPException(status_code=400, detail=f"PDF exceeds the maximum limit of {max_pages} pages.")
            pages_text = []
            for p in reader.pages:
                t = p.extract_text()
                if t:
                    pages_text.append(t)
            extracted_text = "\n\n".join(pages_text)
        except HTTPException:
            raise
        except Exception as ex:
            logger.error(f"Error extracting text from uploaded PDF {safe_filename}: {ex}")
            raise HTTPException(status_code=400, detail="Failed to parse document text.")
    else:
        if b"\x00" in raw_bytes:
            raise HTTPException(status_code=400, detail="Text file appears to contain binary data.")
        extracted_text = raw_bytes.decode("utf-8", errors="replace")

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text could be extracted from the document. Please ensure it contains selectable text."
        )

    retry_after = check_and_increment_gemini_quota(f"user:{user.id}")
    if retry_after:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily AI query quota reached. Please try again tomorrow.",
            headers={"Retry-After": str(retry_after)}
        )

    analysis_text = analyze_uploaded_legal_document(extracted_text, filename=safe_filename)
    if not analysis_text:
        analysis_text = (
            "DOCUMENT SUMMARY:\n"
            "Document parsed successfully. Automated analytical synthesis is temporarily unavailable.\n\n"
            "EXTRACTED PREVIEW:\n"
            f"{extracted_text[:600]}..."
        )

    return DocumentAnalysisResponse(
        filename=safe_filename,
        file_size_bytes=len(content),
        extracted_character_count=len(extracted_text),
        analysis=analysis_text,
        disclaimer=(
            "Uploaded Document Analysis • Note: This is an analytical review of user-uploaded text, "
            "not an official statutory publication or government gazette."
        )
    )


# ================================================================
# Legal Search Endpoint
# ================================================================

@app.post("/api/search", response_model=SearchResponse)
@limiter.limit("30/minute")
def search_bns(request: Request, request_body: SearchRequest):
    """
    Semantic vector search endpoint over ChromaDB BNS legal corpus.
    Accepts natural language questions in English, Hindi, or Marathi.
    """
    query_str = request_body.query.strip()
    if not query_str:
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")

    try:
        raw_results = search_legal_sections(query=query_str, top_k=request_body.top_k or 5)
        
        formatted_results: List[SectionResult] = []
        for r in raw_results:
            chap_num = r.get("chapter_number", "")
            chap_title = r.get("chapter_title", "")
            chapter_str = f"{chap_num} – {chap_title}".strip(" – ") if (chap_num or chap_title) else "BNS Provisions"
            
            formatted_results.append(
                SectionResult(
                    section=str(r.get("section_number", "")),
                    title=str(r.get("section_title", "")),
                    chapter=chapter_str,
                    content=str(r.get("text", "")),
                    distance=round(float(r.get("distance", 0.0)), 4),
                    act=r.get("act_name") or "Bharatiya Nyaya Sanhita, 2023",
                    source_pages=r.get("source_pages")
                )
            )

        return SearchResponse(
            query=query_str,
            total_results=len(formatted_results),
            results=formatted_results
        )

    except Exception as e:
        logger.error("Error executing semantic search: %s", e, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve legal sections from the vector database. Please check backend logs."
        )


# ================================================================
# Legal Ask Endpoint (RAG: BNS Retrieval + Gemini Generation)
# ================================================================

def detect_language(text: str, requested_lang: Optional[str] = None) -> str:
    """
    Determines response language honoring explicit selector or input script.
    """
    req = (requested_lang or "").strip().lower()
    if req in ["hi", "mr"]:
        return req
    
    # If explicitly English, check if text is written in Devanagari
    if not re.search(r"[\u0900-\u097f]", text):
        return "en"

    # Distinguish Marathi vs Hindi via common markers
    marathi_markers = [
        r"(?:काय|आहे|नाही|कशी|कसा|शिक्षा|खुनासाठी|हत्येसाठी|झाला|केला|केली|दिला|दिली)"
    ]
    for m in marathi_markers:
        if re.search(m, text):
            return "mr"
    return "hi"


@app.post("/api/scope", response_model=ScopeCheckResponse)
@limiter.limit("30/minute")
def check_scope_endpoint(request: Request, scope_request: ScopeRequest):
    """
    Fast deterministic query scope & legal act router check (<1ms response time).
    Exposes backend query_scope routing decision directly to frontend for dynamic UI states.
    """
    q = scope_request.question.strip()
    if not q:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    
    req_lang = detect_language(q, scope_request.language)
    res = classify_query_scope(q, req_lang)
    
    act_name_map = {
        "bns": "BNS 2023",
        "bnss": "BNSS 2023",
        "bsa": "BSA 2023",
        "constitution": "Constitution of India",
        "out_of_scope": "Out of Scope",
        "uncertain": "Uncertain Scope"
    }
    
    return ScopeCheckResponse(
        question=q,
        scope=res.scope,
        act_name=act_name_map.get(res.scope, "BNS 2023"),
        reason=res.reason
    )


@app.post("/api/ask", response_model=AskResponse)
@limiter.limit(RATE_LIMIT_ASK)
def ask_vidhi(request: Request, ask_request: AskRequest, current_user: Optional[UserResponse] = Depends(get_current_user_optional)):
    """
    Full Document-Grounded RAG pipeline:
      1. Language Selection / Detection.
      2. ChromaDB semantic retrieval over 358 verified BNS legal provisions.
      3. Format retrieved statutory passages.
      4. Grounded answer generation + Translation for English, Hindi, or Marathi.
      5. Auto-record to user's private chat history if authenticated.
    """
    question = ask_request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    quota_key = f"user:{current_user.id}" if current_user else f"ip:{get_client_ip(request)}"
    retry_after = check_and_increment_gemini_quota(quota_key)
    if retry_after:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily AI query quota reached. Please try again tomorrow.",
            headers={"Retry-After": str(retry_after)}
        )

    t_req_start = time.perf_counter()

    # Determine target response language ('en', 'hi', 'mr')
    req_lang = detect_language(question, ask_request.language)
    logger.info("Pipeline Step 1 [Language Detection]: query_len=%d, Lang='%s'", len(question), req_lang)

    # ── Step 1b: Legacy Law Detection FIRST, then Query Scope Guard / Router ───
    legacy_hit = detect_legacy_law_reference(question)
    if legacy_hit:
        effective_scope = legacy_hit["new_act"].lower()
        t_scope = 0.0
        logger.info(
            "Pipeline Step 1b [Legacy Law Auto-Mapper]: %s %s -> %s %s",
            legacy_hit["old_act"], legacy_hit["old_section"],
            legacy_hit["new_act"], legacy_hit["new_section"],
        )
    else:
        t_scope_start = time.perf_counter()
        scope_res = classify_query_scope(question, req_lang)
        t_scope = time.perf_counter() - t_scope_start
        effective_scope = scope_res.scope
        logger.info(f"Pipeline Step 1b [Query Scope in {t_scope:.4f}s]: Scope='{effective_scope}', Reason='{scope_res.reason}'")

    if effective_scope in ["constitution", "out_of_scope", "uncertain"]:
        # Non-retrieval queries (constitution, out_of_scope, uncertain) bypass retrieval and Gemini
        full_answer, short_answer, grounding_tag = get_scope_response_message(scope_res.scope, req_lang)

        if current_user and hasattr(current_user, "id"):
            try:
                add_chat_history_entry(
                    user_id=current_user.id,
                    question=question,
                    answer=full_answer,
                    short_answer=short_answer,
                    language=req_lang,
                    grounding_tag=grounding_tag,
                    sources=[]
                )
            except Exception as eh:
                logger.warning("Failed to record history: %s", eh)

        return AskResponse(
            question=question,
            answer=full_answer,
            short_answer=short_answer or "",
            language=req_lang,
            grounding_tag=grounding_tag,
            sources=[],
            gemini_used=False,
            scope=scope_res.scope,
        )

    # ── Step 2: Semantic Retrieval from ChromaDB based on Scope ─────────────
    t_retrieval_start = time.perf_counter()
    retrieval_query = (
        f"{question} {legacy_hit['new_act']} Section {legacy_hit['new_section']} {legacy_hit['new_title']}"
        if legacy_hit
        else question
    )
    if effective_scope == "bnss":
        try:
            raw_results = retrieve_bnss(query=retrieval_query, top_k=5)
        except Exception as e:
            if not legacy_hit:
                logger.error("BNSS retrieval failed for ask endpoint: %s", e, exc_info=True)
                raise HTTPException(
                    status_code=500,
                    detail="Failed to retrieve relevant BNSS sections. Please check backend logs."
                )
            logger.warning("BNSS retrieval error with legacy_hit active; falling back to direct section lookup: %s", e)
            raw_results = []

        if not raw_results and not legacy_hit:
            raise HTTPException(
                status_code=404,
                detail="No relevant BNSS sections found for this question. Try rephrasing."
            )

        sources: List[SourceSection] = []
        for r in raw_results:
            chap_title = r.get("chapter", "")
            if not chap_title:
                cn, ct = r.get("chapter_number", ""), r.get("chapter_title", "")
                chap_title = f"{cn} – {ct}".strip(" – ")
            chapter_str = chap_title if chap_title else "BNSS Provisions"
            sec_num = str(r.get("section_number", ""))
            sec_title = str(r.get("section_title", ""))
            sources.append(SourceSection(
                section_number=sec_num,
                section=sec_num,
                section_title=sec_title,
                title=sec_title,
                chapter=chapter_str,
                content=str(r.get("text", "")),
                act="BNSS",
                act_name=r.get("act_name") or r.get("act") or "Bharatiya Nagarik Suraksha Sanhita, 2023",
                source_pages=r.get("source_pages"),
                relevance_score=round(float(r.get("final_dist", r.get("distance", 0.0))), 4),
            ))

        act_label = "BNSS 2023"
        fallback_act_text = "Bharatiya Nagarik Suraksha Sanhita, 2023"
        current_scope = "bnss"

    elif effective_scope == "bsa":
        try:
            raw_results = retrieve_bsa(query=retrieval_query, top_k=5)
        except Exception as e:
            if not legacy_hit:
                logger.error("BSA retrieval failed for ask endpoint: %s", e, exc_info=True)
                raise HTTPException(
                    status_code=500,
                    detail="Failed to retrieve relevant BSA sections. Please check backend logs."
                )
            logger.warning("BSA retrieval error with legacy_hit active; falling back to direct section lookup: %s", e)
            raw_results = []

        if not raw_results and not legacy_hit:
            raise HTTPException(
                status_code=404,
                detail="No relevant BSA sections found for this question. Try rephrasing."
            )

        sources: List[SourceSection] = []
        for r in raw_results:
            chap_title = r.get("chapter_title", "")
            chap_num = r.get("chapter_number", "")
            chapter_str = f"{chap_num} – {chap_title}".strip(" – ") if (chap_num or chap_title) else "BSA Provisions"
            sec_num = str(r.get("section_number", ""))
            sec_title = str(r.get("section_title", ""))
            sources.append(SourceSection(
                section_number=sec_num,
                section=sec_num,
                section_title=sec_title,
                title=sec_title,
                chapter=chapter_str,
                content=str(r.get("text", "")),
                act="BSA",
                act_name=r.get("act_name") or "Bharatiya Sakshya Adhiniyam, 2023",
                source_pages=r.get("source_pages"),
                relevance_score=round(float(r.get("score", r.get("distance", 0.0))), 4),
            ))

        act_label = "BSA 2023"
        fallback_act_text = "Bharatiya Sakshya Adhiniyam, 2023"
        current_scope = "bsa"

    else:  # effective_scope == "bns"
        try:
            raw_results = search_legal_sections(query=retrieval_query, top_k=5)
        except Exception as e:
            if not legacy_hit:
                logger.error("BNS retrieval failed for ask endpoint: %s", e, exc_info=True)
                raise HTTPException(
                    status_code=500,
                    detail="Failed to retrieve relevant BNS sections. Please check backend logs."
                )
            logger.warning("BNS retrieval error with legacy_hit active; falling back to direct section lookup: %s", e)
            raw_results = []

        if not raw_results and not legacy_hit:
            raise HTTPException(
                status_code=404,
                detail="No relevant BNS sections found for this question. Try rephrasing."
            )

        sources: List[SourceSection] = []
        for r in raw_results:
            chap_num = r.get("chapter_number", "")
            chap_title = r.get("chapter_title", "")
            chapter_str = f"{chap_num} – {chap_title}".strip(" – ") if (chap_num or chap_title) else "BNS Provisions"
            sec_num = str(r.get("section_number", ""))
            sec_title = str(r.get("section_title", ""))
            sources.append(SourceSection(
                section_number=sec_num,
                section=sec_num,
                section_title=sec_title,
                title=sec_title,
                chapter=chapter_str,
                content=str(r.get("text", "")),
                act="BNS",
                act_name=r.get("act_name") or "Bharatiya Nyaya Sanhita, 2023",
                source_pages=r.get("source_pages"),
                relevance_score=round(float(r.get("distance", 0.0)), 4),
            ))

        act_label = "BNS 2023"
        fallback_act_text = "Bharatiya Nyaya Sanhita, 2023"
        current_scope = "bns"

    # Ensure mapped new section from legacy reference is prioritized at index 0
    legacy_mapping_obj: Optional[LegacyMapping] = None
    if legacy_hit:
        rec = legacy_hit["section_record"]
        mapped_sec_num = legacy_hit["new_section"]
        mapped_act = legacy_hit["new_act"]
        existing_idx = next((i for i, s in enumerate(sources) if str(s.section_number) == mapped_sec_num), None)
        if existing_idx is not None:
            if existing_idx > 0:
                sources.insert(0, sources.pop(existing_idx))
        else:
            chap_num = rec.get("chapter_number") or ""
            chap_title = rec.get("chapter_title") or ""
            chap_str = f"{chap_num} – {chap_title}".strip(" – ") if (chap_num or chap_title) else f"{mapped_act} Provisions"
            sources.insert(0, SourceSection(
                section_number=mapped_sec_num,
                section=mapped_sec_num,
                section_title=legacy_hit["new_title"],
                title=legacy_hit["new_title"],
                chapter=chap_str,
                content=str(rec.get("text", "")),
                act=mapped_act,
                act_name=rec.get("act_name") or fallback_act_text,
                source_pages=rec.get("source_pages"),
                relevance_score=0.0,
            ))
            sources = sources[:5]

        legacy_mapping_obj = LegacyMapping(
            old_act=legacy_hit["old_act"],
            old_section=legacy_hit["old_section"],
            new_act=mapped_act,
            new_section=mapped_sec_num,
            new_title=legacy_hit["new_title"],
            change_note=legacy_hit["change_note"],
        )

    t_retrieval = time.perf_counter() - t_retrieval_start
    retrieved_sec_nums = [s.section_number for s in sources]
    logger.info(f"Pipeline Step 2 [Retrieved {current_scope.upper()} Sections in {t_retrieval:.4f}s]: {retrieved_sec_nums}")

    context_for_gemini = [
        {
            "section": s.section_number,
            "title": s.section_title,
            "chapter": s.chapter,
            "content": s.content,
            "act_name": s.act_name or s.act,
        }
        for s in sources
    ]

    # ── Step 3 & 4: Grounded Answer + Short Answer + Section Summaries ────────
    logger.info(f"Pipeline Step 3 & 4 [Grounded Answer -> Translation/Simplification]: Target Lang='{req_lang}'")
    t_gemini_start = time.perf_counter()
    full_answer, short_answer, section_summaries = generate_legal_answer_with_summaries(
        question=question,
        context_sections=context_for_gemini,
        language=req_lang,
        top_context=5,
    )
    t_gemini = time.perf_counter() - t_gemini_start

    gemini_used = True
    if full_answer is None:
        gemini_used = False
        full_answer = (
            f"Gemini language synthesis is currently unavailable. "
            f"Please review the relevant {act_label} sections listed below."
        )
        short_answer = f"Statutory source provisions retrieved directly from {fallback_act_text}."
        logger.warning("Gemini unavailable for ask endpoint — returning retrieval-only response.")

    def _fallback_section_summary(src: SourceSection) -> str:
        raw = re.sub(r"^\s*\d+[A-Za-z]?\.\s*", "", src.content or "").strip()
        first_sentence = re.split(r"(?<=[.।])\s+", raw, maxsplit=1)[0].strip()
        if len(first_sentence) > 180:
            first_sentence = first_sentence[:177].rstrip() + "..."
        return first_sentence or f"{src.act} Section {src.section_number}: {src.section_title}"

    for idx, src in enumerate(sources):
        sec_sum = section_summaries.get(src.section_number)
        if not sec_sum and idx == 0 and gemini_used and short_answer:
            sec_sum = short_answer
        src.summary = sec_sum or _fallback_section_summary(src)

    grounding_tag = (
        f"Source: {act_label} • Document Grounded"
        if req_lang == "en"
        else f"Source: {act_label} • Translated from retrieved {current_scope.upper()} source"
    )

    # ── Step 5: Record history if user is authenticated ───────────────────────
    if current_user and hasattr(current_user, "id"):
        try:
            add_chat_history_entry(
                user_id=current_user.id,
                question=question,
                answer=full_answer,
                short_answer=short_answer,
                language=req_lang,
                grounding_tag=grounding_tag,
                sources=[
                    {
                        "section_number": s.section_number,
                        "section": s.section,
                        "section_title": s.section_title,
                        "title": s.title,
                        "summary": s.summary,
                        "chapter": s.chapter,
                        "content": s.content,
                        "act": s.act,
                        "act_name": s.act_name,
                        "source_pages": s.source_pages,
                        "relevance_score": s.relevance_score
                    }
                    for s in sources
                ]
            )
        except Exception as eh:
            logger.warning(f"Failed to record history for user {current_user.id}: {eh}")

    t_total = time.perf_counter() - t_req_start
    logger.info(
        f"AskVidhi Pipeline Completed in {t_total:.4f}s [Scope: {current_scope} ({t_scope:.4f}s) | "
        f"Retrieval: {len(sources)} sections ({t_retrieval:.4f}s) | Gemini: {t_gemini:.4f}s (used={gemini_used})]"
    )

    return AskResponse(
        question=question,
        answer=full_answer,
        short_answer=short_answer or "",
        language=req_lang,
        grounding_tag=grounding_tag,
        sources=sources,
        gemini_used=gemini_used,
        scope=current_scope,
        legacy_mapping=legacy_mapping_obj,
    )


# ================================================================
# BNS Section Explorer Endpoints (Direct Structured Access)
# ================================================================

class BnsSectionSummary(BaseModel):
    section_number: str = Field(..., description="BNS section number (e.g. 103)")
    section_title: str = Field(..., description="BNS section title (e.g. Punishment for murder.)")
    chapter_number: Optional[str] = Field(None, description="Chapter number (e.g. CHAPTER VI)")
    chapter_title: Optional[str] = Field(None, description="Chapter title")
    act: str = Field("BNS", description="Statute code")
    act_name: str = Field("Bharatiya Nyaya Sanhita, 2023", description="Full Act name")
    preview: str = Field(..., description="Short text preview snippet")
    source_pages: Optional[List[int]] = Field(None, description="Gazette source page numbers")


class BnsSectionDetail(BaseModel):
    act: str = Field("BNS", description="Statute code")
    act_name: str = Field("Bharatiya Nyaya Sanhita, 2023", description="Full Act name")
    chapter_number: Optional[str] = Field(None, description="Chapter number")
    chapter_title: Optional[str] = Field(None, description="Chapter title")
    section_number: str = Field(..., description="BNS section number")
    section_title: str = Field(..., description="BNS section title")
    text: str = Field(..., description="Complete official statutory legal text")
    source_pages: Optional[List[int]] = Field(None, description="Gazette source page numbers")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Corpus metadata")


@app.get("/api/bns/sections", response_model=List[BnsSectionSummary])
def list_bns_sections(q: Optional[str] = None):
    """
    Returns available BNS sections with optional search query parameter.
    Searches by section number and section title directly against the structured dataset.
    """
    return get_bns_sections(query=q)


@app.get("/api/bns/sections/{section_number}", response_model=BnsSectionDetail)
def get_bns_section(section_number: str):
    """
    Returns the complete structured record for the requested BNS section.
    Includes section number, title, complete legal text, source pages, and metadata.
    """
    record = get_bns_section_by_number(section_number)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BNS section '{section_number}' not found. Please verify the section number."
        )
    return record


class BnsCompareResponse(BaseModel):
    section1: BnsSectionDetail
    section2: BnsSectionDetail


@app.get("/api/bns/compare", response_model=BnsCompareResponse)
def compare_bns_sections_endpoint(
    section1: Optional[str] = Query(None, description="First BNS section number (e.g. 103)"),
    section2: Optional[str] = Query(None, description="Second BNS section number (e.g. 105)")
):
    """
    Returns complete structured records for two BNS sections for side-by-side comparison.
    Validates both section numbers.
    Returns 200 when both exist, 404 when either does not exist, 400 when parameter(s) missing.
    """
    if not section1 or not section1.strip() or not section2 or not section2.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Both 'section1' and 'section2' query parameters are required for comparison."
        )

    try:
        return compare_sections(section1=section1, section2=section2)
    except BnsSectionNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )


@app.get("/api/bnss/sections", response_model=List[BnsSectionSummary])
def list_bnss_sections(q: Optional[str] = None):
    """
    Returns available BNSS sections with optional search query parameter.
    Searches by section number, section title, and statutory text directly against the structured dataset.
    """
    return get_bnss_sections(query=q)


@app.get("/api/bnss/sections/{section_number}", response_model=BnsSectionDetail)
def get_bnss_section(section_number: str):
    """
    Returns the complete structured record for the requested BNSS section.
    Includes section number, title, complete legal text, source pages, and metadata.
    """
    record = get_bnss_section_by_number(section_number)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BNSS section '{section_number}' not found. Please verify the section number."
        )
    return record


@app.get("/api/bsa/sections", response_model=List[BnsSectionSummary])
def list_bsa_sections(q: Optional[str] = None):
    """
    Returns available BSA sections with optional search query parameter.
    Searches by section number, section title, and statutory text directly against the structured dataset.
    """
    return get_bsa_sections(query=q)


@app.get("/api/bsa/sections/{section_number}", response_model=BnsSectionDetail)
def get_bsa_section(section_number: str):
    """
    Returns the complete structured record for the requested BSA section.
    Includes section number, title, complete legal text, source pages, and metadata.
    """
    record = get_bsa_section_by_number(section_number)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BSA section '{section_number}' not found. Please verify the section number."
        )
    return record


# ================================================================
# Criminal Case Library API Endpoints
# ================================================================

class CaseDetail(BaseModel):
    id: str
    case_name: str
    court: str
    year: int
    citation: Optional[str] = None
    case_number: Optional[str] = None
    category: str
    subcategory: Optional[str] = None
    facts_summary: str
    legal_issue: str
    decision_summary: str
    significance: str
    relevant_bns_sections: List[str] = []
    relevant_bnss_sections: List[str] = []
    relevant_constitution_articles: List[str] = []
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    judgment_url: Optional[str] = None
    judgment_date: Optional[str] = None
    pdf_filename: Optional[str] = None
    has_pdf: bool = False
    verified: int = 1
    verified_date: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


@app.get("/api/cases", response_model=List[CaseDetail])
def list_cases(
    category: Optional[str] = None,
    year: Optional[int] = None,
    court: Optional[str] = None,
    q: Optional[str] = None
):
    """
    Returns list of criminal cases matching optional filters (category, year, court, keyword query).
    Operates strictly against the local persistent SQLite repository.
    """
    return case_repository.get_all(category=category, year=year, court=court, query=q)


@app.get("/api/cases/categories", response_model=List[str])
def get_case_categories():
    """
    Returns list of distinct case categories available in the Case Library.
    """
    return case_repository.get_categories()


@app.get("/api/cases/search", response_model=List[CaseDetail])
def search_cases(
    q: str = Query(..., min_length=1, description="Search query string")
):
    """
    Deterministic database search across case names, citations, legal issues, facts, and significance.
    """
    return case_repository.search(query=q)


@app.get("/api/cases/category/{category}", response_model=List[CaseDetail])
def get_cases_by_category(category: str):
    """
    Returns all cases belonging to a specific category.
    """
    return case_repository.get_all(category=category)


@app.get("/api/cases/{case_id}", response_model=CaseDetail)
def get_case_by_id(case_id: str):
    """
    Returns full details for a specific case by case_id.
    """
    case = case_repository.get_by_id(case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found in Case Library."
        )
    return case


@app.get("/api/cases/{case_id}/pdf")
def get_case_pdf(case_id: str):
    """
    Safely serves the official judgment PDF for a given case.
    Validates file existence strictly within legal_documents/.
    Prevents path traversal and returns appropriate PDF content headers.
    """
    case = case_repository.get_by_id(case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found in Case Library."
        )

    pdf_filename = case.get("pdf_filename")
    if not pdf_filename or not str(pdf_filename).strip():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No judgment PDF is attached to case '{case.get('case_name', case_id)}'."
        )

    safe_name = Path(str(pdf_filename)).name
    pdf_path = (LEGAL_DOCUMENTS_DIR / safe_name).resolve()

    if not pdf_path.is_relative_to(LEGAL_DOCUMENTS_DIR) or not pdf_path.exists() or not pdf_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Judgment PDF file not found on server."
        )

    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=safe_name,
        headers={"Content-Disposition": f'inline; filename="{safe_name}"'}
    )


# ================================================================
# E-FIR ASSISTANT ENDPOINTS
# ================================================================

@app.post("/api/efir/analyze", response_model=EFIRAnalysisResult)
@limiter.limit("15/minute")
def efir_analyze_endpoint(request: Request, req: EFIRInputData):
    """
    Step 1 - 5 of E-FIR Assistant Workflow:
    - Extracts structured facts from user input without inventing details.
    - Classifies query scope deterministically.
    - Retrieves grounded BNS/BNSS statutory legal section from ChromaDB.
    - Returns verbatim statutory text and source information.
    """
    try:
        return analyze_efir_incident(req)
    except Exception as e:
        logger.error("Error in /api/efir/analyze: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze incident. Please try again or check your input."
        )


@app.post("/api/efir/draft", response_model=EFIRDraftResponse)
@limiter.limit("15/minute")
def efir_draft_endpoint(request: Request, req: EFIRDraftRequest):
    """
    Step 6 - 8 of E-FIR Assistant Workflow:
    - Formats a formal written FIR draft based strictly on user facts and retrieved statutory source.
    - Does NOT invent facts, dates, suspects, evidence, or police stations.
    - Returns official filing guidance under BNSS Section 173.
    """
    try:
        return generate_efir_draft(req)
    except Exception as e:
        logger.error("Error in /api/efir/draft: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate FIR draft. Please try again."
        )


@app.get("/api/efir/guidance", response_model=List[FilingGuidanceStep])
def efir_guidance_endpoint():
    """
    Returns official filing guidance under Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023.
    """
    return get_official_filing_guidance()


# ================================================================
# CRIMINAL CASE ANALYZER ENDPOINTS
# ================================================================

@app.post("/api/analyze-case", response_model=CaseAnalysisResponse)
@limiter.limit("15/minute")
def analyze_case_endpoint(request: Request, req: CaseAnalysisRequest):
    """
    Analyzes a natural-language criminal incident scenario across:
    - BNS 2023: Substantive Offences & Punishments
    - BNSS 2023: Criminal Procedure, Investigation, Arrest, Bail, Trial
    - BSA 2023: Evidence, Relevancy, Admissibility, Witnesses
    
    Strictly grounded in ChromaDB indexed legal corpora.
    """
    try:
        return analyze_criminal_case(req.scenario, language=req.language or "en")
    except Exception as e:
        logger.error("Error in /api/analyze-case: %s", e, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze criminal case. Please try again."
        )


# ================================================================
# EVIDENCE TIMELINE BUILDER ENDPOINTS
# ================================================================

@app.post("/api/timeline/generate", response_model=TimelineResult)
@limiter.limit("15/minute")
async def generate_timeline_endpoint(
    request: Request,
    incident_description: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
    language: Optional[str] = Form("en"),
    files: Optional[List[UploadFile]] = File(None)
):
    """
    Extracts and organizes chronological timeline events from an incident description
    and uploaded documents (PDF/TXT).
    """
    incident_text = (incident_description or "").strip()
    notes_text = (notes or "").strip()
    lang = (language or "en").strip()

    parsed_docs: List[Tuple[str, str]] = []

    if files:
        if len(files) > 5:
            raise HTTPException(
                status_code=400,
                detail="A maximum of 5 files can be uploaded at a time."
            )
        for upload_file in files:
            clean_base = Path(upload_file.filename).name if upload_file.filename else "uploaded_document"
            safe_filename = re.sub(r'[^\w\.-]', '_', clean_base) or "uploaded_document"
            ext = Path(safe_filename).suffix.lower()
            if ext not in SUPPORTED_EXTENSIONS:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unsupported file type '{ext}' for file '{safe_filename}'. Only text-based .pdf and .txt files are supported."
                )

            try:
                content = await upload_file.read()
                if len(content) > MAX_FILE_SIZE_BYTES:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File '{safe_filename}' exceeds 5MB size limit ({len(content)} bytes)."
                    )
                doc_text = extract_text_from_file_bytes(content, safe_filename)
                parsed_docs.append((safe_filename, doc_text))
            except ValueError as ve:
                raise HTTPException(status_code=400, detail=str(ve))
            except Exception as ex:
                logger.error(f"Error reading upload file '{safe_filename}': {ex}")
                raise HTTPException(status_code=400, detail=f"Failed to process file '{safe_filename}'.")

    if not incident_text and not parsed_docs:
        raise HTTPException(
            status_code=400,
            detail="Please provide an incident description or upload at least one readable document (.pdf or .txt)."
        )

    try:
        return extract_timeline_with_gemini(
            incident_text=incident_text,
            documents=parsed_docs,
            notes=notes_text,
            language=lang
        )
    except Exception as e:
        logger.error(f"Error generating timeline: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate evidence timeline. Please try again."
        )


@app.post("/api/timeline/provisions", response_model=TimelineProvisionsResponse)
@limiter.limit("15/minute")
def retrieve_timeline_provisions_endpoint(request: Request, req: TimelineProvisionsRequest):
    """
    Retrieves potentially relevant legal provisions (BNS, BNSS, BSA)
    based on the extracted timeline events.
    """
    if not req.events:
        raise HTTPException(status_code=400, detail="No timeline events provided for provision retrieval.")

    try:
        return retrieve_timeline_legal_provisions(
            events=req.events,
            context=req.context or "",
            language=req.language or "en"
        )
    except Exception as e:
        logger.error(f"Error retrieving timeline legal provisions: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve legal provisions. Please try again."
        )


# ================================================================
# ONE-CLICK LEGAL DRAFT GENERATOR ENDPOINTS
# ================================================================

class DraftGenerateRequest(BaseModel):
    draft_type: str = Field(..., description="'police_complaint' | 'legal_notice' | 'rti_application'")
    facts: str = Field(..., min_length=3, max_length=5000, description="Incident summary or facts")
    language: Optional[str] = Field("English", description="'English' | 'Hindi' | 'Marathi'")
    matched_sections: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    applicant_name: Optional[str] = Field(None, max_length=150)
    recipient_name: Optional[str] = Field(None, max_length=200)
    incident_date: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, max_length=200)
    relief_sought: Optional[str] = Field(None, max_length=500)
    draft_text: Optional[str] = Field(None, max_length=15000, description="Optional pre-edited draft text for PDF rendering")

    @field_validator("draft_type")
    @classmethod
    def validate_draft_type(cls, v: str) -> str:
        val = (v or "").strip().lower()
        if val not in ALLOWED_DRAFT_TYPES:
            raise ValueError(f"Invalid draft_type '{v}'. Allowed: {', '.join(sorted(ALLOWED_DRAFT_TYPES))}")
        return val


class DraftPreviewResponse(BaseModel):
    draft_type: str
    title: str
    draft_text: str
    disclaimer: str


@app.post("/api/drafts/preview", response_model=DraftPreviewResponse)
@limiter.limit("10/minute")
def preview_legal_draft_endpoint(
    request: Request,
    req: DraftGenerateRequest,
    current_user: Optional[UserResponse] = Depends(get_current_user_optional),
):
    quota_key = f"user:{current_user.id}" if current_user else f"ip:{get_client_ip(request)}"
    retry_after = check_and_increment_gemini_quota(quota_key)
    if retry_after:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily AI query quota reached. Please try again tomorrow.",
            headers={"Retry-After": str(retry_after)},
        )
    return generate_draft_text(
        draft_type=req.draft_type,
        facts=req.facts,
        language=req.language or "English",
        matched_sections=req.matched_sections or [],
        applicant_name=req.applicant_name,
        recipient_name=req.recipient_name,
        incident_date=req.incident_date,
        location=req.location,
        relief_sought=req.relief_sought,
    )


@app.post("/api/drafts/generate")
@limiter.limit("10/minute")
def generate_legal_draft_pdf_endpoint(
    request: Request,
    req: DraftGenerateRequest,
    current_user: Optional[UserResponse] = Depends(get_current_user_optional),
):
    if req.draft_text and req.draft_text.strip():
        title = DRAFT_TITLES.get(req.draft_type, "LEGAL DRAFT")
        draft_text = req.draft_text.strip()
    else:
        quota_key = f"user:{current_user.id}" if current_user else f"ip:{get_client_ip(request)}"
        retry_after = check_and_increment_gemini_quota(quota_key)
        if retry_after:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Daily AI query quota reached. Please try again tomorrow.",
                headers={"Retry-After": str(retry_after)},
            )
        generated = generate_draft_text(
            draft_type=req.draft_type,
            facts=req.facts,
            language=req.language or "English",
            matched_sections=req.matched_sections or [],
            applicant_name=req.applicant_name,
            recipient_name=req.recipient_name,
            incident_date=req.incident_date,
            location=req.location,
            relief_sought=req.relief_sought,
        )
        title = generated["title"]
        draft_text = generated["draft_text"]

    pdf_bytes = render_draft_pdf(title=title, draft_text=draft_text)
    filename = f"VIDHI_{req.draft_type}_Draft.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ================================================================
# CHAT-WITH-UPLOADED-NOTICE ENDPOINTS (PDF / JPG / PNG)
# ================================================================

class NoticeAskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    extracted_text: str = Field(..., min_length=1, max_length=30000)
    language: Optional[str] = Field("en")


@app.post("/api/notice/analyze")
@limiter.limit("10/minute")
async def analyze_notice_endpoint(
    request: Request,
    file: UploadFile = File(...),
    language: Optional[str] = Form("en"),
    current_user: Optional[UserResponse] = Depends(get_current_user_optional),
):
    raw_filename = file.filename or "uploaded_notice"
    clean_base = Path(raw_filename).name
    safe_filename = re.sub(r"[^\w\.-]", "_", clean_base) or "uploaded_notice"
    ext = Path(safe_filename).suffix.lower()

    if ext not in ALLOWED_NOTICE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed formats: PDF (.pdf), JPG (.jpg/.jpeg), PNG (.png).",
        )

    expected_mime = MIME_BY_EXT.get(ext)
    if file.content_type and file.content_type.lower() not in {expected_mime, "application/octet-stream"}:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid MIME type '{file.content_type}' for '{ext}' file.",
        )

    chunk_size = 1024 * 512
    content = bytearray()
    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
        content.extend(chunk)
        if len(content) > MAX_UPLOAD_BODY_BYTES:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 10MB limit. Please upload a smaller file.",
            )

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    raw_bytes = bytes(content)
    if not validate_notice_magic_bytes(raw_bytes, ext):
        raise HTTPException(status_code=400, detail="File content does not match its extension signature.")

    quota_key = f"user:{current_user.id}" if current_user else f"ip:{get_client_ip(request)}"
    retry_after = check_and_increment_gemini_quota(quota_key)
    if retry_after:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily AI query quota reached. Please try again tomorrow.",
            headers={"Retry-After": str(retry_after)},
        )

    return analyze_uploaded_notice(
        raw_bytes=raw_bytes,
        ext=ext,
        filename=safe_filename,
        language=language or "en",
    )


@app.post("/api/notice/ask")
@limiter.limit("20/minute")
def ask_about_notice_endpoint(
    request: Request,
    req: NoticeAskRequest,
    current_user: Optional[UserResponse] = Depends(get_current_user_optional),
):
    quota_key = f"user:{current_user.id}" if current_user else f"ip:{get_client_ip(request)}"
    retry_after = check_and_increment_gemini_quota(quota_key)
    if retry_after:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily AI query quota reached. Please try again tomorrow.",
            headers={"Retry-After": str(retry_after)},
        )
    answer = answer_notice_question(
        question=req.question.strip(),
        extracted_text=req.extracted_text,
        language=req.language or "en",
    )
    return {"answer": answer}


if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host=host, port=port, reload=not IS_PRODUCTION)
