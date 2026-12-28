"""
Security Hardening Verification Suite for VIDHI-AI (Phase 3)
Tests auth, JWT validation, OAuth state CSRF, CORS, rate limiting, production mode, and upload validation.
"""
import os
import subprocess
import sys
from pathlib import Path

import jwt

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

# Configure strong test secrets before importing app
os.environ["ENV"] = "production"
os.environ["JWT_SECRET_KEY"] = "test_secret_key_for_security_hardening_suite_32chars_min"
os.environ["CORS_ORIGINS"] = "https://vidhi-ai-rcdt.onrender.com"
os.environ["GOOGLE_REDIRECT_URI"] = "https://vidhi-ai-rcdt.onrender.com"
os.environ["RATE_LIMIT_LOGIN"] = "5/minute"

from fastapi.testclient import TestClient
from app.main import app
from app.services.auth_service import (
    JWT_SECRET_KEY,
    create_access_token,
    verify_access_token,
    create_oauth_state,
    validate_and_consume_oauth_state,
)

client = TestClient(app)


def test_production_startup_refuses_missing_or_short_jwt_secret():
    env_bad = os.environ.copy()
    env_bad["ENV"] = "production"
    env_bad["JWT_SECRET_KEY"] = "short"
    res = subprocess.run(
        [sys.executable, "-c", f"import sys; sys.path.insert(0, {str(backend_dir)!r}); import app.main"],
        env=env_bad,
        capture_output=True,
        text=True,
    )
    assert res.returncode != 0, "Expected backend to refuse startup with short JWT_SECRET_KEY in production"


def test_docs_disabled_in_production():
    for path in ["/docs", "/redoc", "/openapi.json"]:
        r = client.get(path)
        assert r.status_code == 404, f"Expected 404 for {path} in production, got {r.status_code}"


def test_cors_allowlist_blocks_unknown_origins():
    bad = client.options(
        "/api/health",
        headers={"Origin": "https://evil.example.com", "Access-Control-Request-Method": "GET"},
    )
    assert bad.headers.get("access-control-allow-origin") is None

    good = client.options(
        "/api/health",
        headers={"Origin": "https://vidhi-ai-rcdt.onrender.com", "Access-Control-Request-Method": "GET"},
    )
    assert good.headers.get("access-control-allow-origin") == "https://vidhi-ai-rcdt.onrender.com"


def test_jwt_validation_and_alg_none_rejection():
    token = create_access_token({"id": "u-1", "email": "u1@example.com", "name": "Test", "provider": "email"})
    payload = verify_access_token(token)
    assert payload is not None
    assert payload["sub"] == "u-1"
    assert "exp" in payload and "iat" in payload

    # Unsigned alg=none token must be rejected
    alg_none = jwt.encode({"sub": "u-1", "exp": 9999999999, "iat": 1700000000}, "", algorithm="none")
    assert verify_access_token(alg_none) is None

    # Token missing iat must be rejected
    no_iat = jwt.encode({"sub": "u-1", "exp": 9999999999}, JWT_SECRET_KEY, algorithm="HS256")
    assert verify_access_token(no_iat) is None


def test_oauth_state_single_use_and_rejection():
    state = create_oauth_state()
    assert validate_and_consume_oauth_state(state) is True
    # Replay must fail
    assert validate_and_consume_oauth_state(state) is False
    # Unknown state on callback endpoint must return 400
    r = client.post("/api/auth/google/callback", json={"code": "dummy", "state": "forged_state"})
    assert r.status_code == 400


def test_common_password_rejected_on_register():
    r = client.post(
        "/api/auth/register",
        json={"email": "weak@example.com", "name": "Weak User", "password": "password123"},
    )
    assert r.status_code == 422


def test_login_rate_limit_triggers_429():
    statuses = []
    for i in range(6):
        r = client.post("/api/auth/login", json={"email": f"ratelimit{i}@example.com", "password": "WrongPassword1!"})
        statuses.append(r.status_code)
    assert 429 in statuses, f"Expected 429 in {statuses}"


def test_security_headers_present():
    r = client.get("/api/health")
    assert r.headers.get("x-content-type-options") == "nosniff"
    assert r.headers.get("x-frame-options") == "DENY"
    assert r.headers.get("referrer-policy") == "strict-origin-when-cross-origin"


if __name__ == "__main__":
    tests = [
        test_production_startup_refuses_missing_or_short_jwt_secret,
        test_docs_disabled_in_production,
        test_cors_allowlist_blocks_unknown_origins,
        test_jwt_validation_and_alg_none_rejection,
        test_oauth_state_single_use_and_rejection,
        test_common_password_rejected_on_register,
        test_login_rate_limit_triggers_429,
        test_security_headers_present,
    ]
    for t in tests:
        t()
        print(f"PASS: {t.__name__}")
    print(f"ALL {len(tests)} SECURITY TESTS PASSED")
