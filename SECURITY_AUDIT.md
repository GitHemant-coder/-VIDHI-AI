# VIDHI-AI Security Audit Report (Phase 1)

**Branch:** `security-hardening`  
**Date:** 2026-12-28  
**Scope:** Full-stack audit of VIDHI-AI (React + Vite frontend, FastAPI + SQLite + ChromaDB backend, Google OAuth 2.0, JWT auth, Gemini API integration, file uploads, dependencies, and deployment configs).  
**Status Legend:**
- **Fixed (pre-Phase 2):** Already addressed during initial production-hardening pass on this branch.
- **Open:** Verified vulnerability/gap to be fixed in Phase 2 (no schema change).
- **Needs decision:** Requires user approval before implementation (e.g., DB schema change, cookie auth migration, account deletion, email verification).

---

## Findings Summary

| ID | Severity | Area | Status | Summary |
| :--- | :--- | :--- | :--- | :--- |
| F-01 | Critical | JWT & Secrets | Fixed (pre-Phase 2) | `JWT_SECRET_KEY` had a hardcoded fallback default and `load_dotenv(override=True)` in `gemini_service.py` could overwrite production env vars. |
| F-02 | High | Token Storage | Needs decision | JWT is stored in `localStorage` (`vidhi_auth_token`), exposing it to any XSS payload. |
| F-03 | High | Google OAuth | Fixed (pre-Phase 2) | Client could supply `redirect_uri`; `state` parameter was not stored or validated server-side. |
| F-04 | High | Prompt Injection | Open | User questions, document text, and filenames are interpolated directly into Gemini prompts without untrusted-data delimiters or anti-injection instructions. |
| F-05 | High | Session Invalidation | Needs decision | No `token_version` column on `users`; logout and password changes do not invalidate previously issued JWTs. |
| F-06 | High | Account Abuse & Lockout | Open / Needs decision | No progressive account lockout after failed logins; no optional Turnstile CAPTCHA hook. |
| F-07 | High | AI Cost Abuse | Needs decision | Rate limiting exists per IP, but there is no server-side per-user daily Gemini quota. |
| F-08 | Medium | Content Security Policy | Open | Static site (`frontend/public/`) has no `_headers` CSP or browser security headers. |
| F-09 | Medium | File Upload Validation | Open | `/api/documents/analyze` and `/api/timeline/generate` validate `.pdf`/`.txt` by extension only, not magic bytes (`%PDF-`), and have no PDF page-count limit. |
| F-10 | Medium | DPDP Act 2023 (Logging & Deletion) | Open / Needs decision | `main.py` logs `question[:60]` and `user.id`; no account/data deletion endpoint and no explicit privacy notice/consent flow. |
| F-11 | Medium | Password Policy & Email Verification | Needs decision | Registration requires only `min_length=6` with no common-password check and no email verification or password reset flow. |
| F-12 | Medium | AI Output Rendering | Open | AI responses are rendered as plain text (`clean_markdown_formatting` + React JSX), which prevents HTML injection today, but lacks explicit DOMPurify/safe-Markdown enforcement if formatting is added. |
| F-13 | Medium | Dependencies (`npm audit`) | Open | `npm audit` reports 5 vulnerabilities (3 moderate, 1 high, 1 critical; `esbuild`/`vite` requires major upgrade, `postcss-selector-parser`/`semver`/`source-map-js` fixable via `npm audit fix`). |
| F-14 | Low | Hardcoded URLs & Error Handling | Fixed (pre-Phase 2) | Hardcoded `127.0.0.1:8000` / `localhost:5174` URLs, missing global exception handler, `/docs` enabled, and generic `"Cannot connect"` banners. |
| F-15 | Low | Database Access | Open (Info) | SQLite queries are parameterized (`?` placeholders) and no SQL errors leak to clients; single-file SQLite has no role separation. |

---

## Detailed Findings

### 1. Hardcoded Secrets and URLs
- **Finding F-01 (Critical — Fixed pre-Phase 2):**
  - **Location:** `backend/app/services/auth_service.py` (former lines 23, 37), `backend/app/services/gemini_service.py` (line 36), `backend/app/main.py` (line 127), `frontend/src/services/*.js`, `frontend/src/components/AskVidhiModal.jsx` (line 33).
  - **Risk:** `JWT_SECRET_KEY` defaulted to `"vidhi_default_secure_secret_key_change_me"` if unset, allowing anyone to forge valid JWTs. `gemini_service.py` called `load_dotenv(..., override=True)`, which could overwrite production env vars if a `.env` file existed. Hardcoded localhost URLs broke production deployments. Git history scan found **0** leaked `AIza...`, `GOCSPX-...`, or `.env` commits.
  - **Fix applied:** Removed hardcoded fallback secret and URLs; enforced `ENV=production` fail-fast when `JWT_SECRET_KEY` is missing or `< 32` chars; disabled `.env` loading in production; centralized frontend URLs in `frontend/src/services/apiClient.js`.

### 2. Google OAuth 2.0
- **Finding F-03 (High — Fixed pre-Phase 2):**
  - **Location:** `backend/app/main.py` (`/api/auth/google/url`, `/api/auth/google/callback`), `backend/app/services/auth_service.py`.
  - **Risk:** The client could pass `redirect_uri` to `/api/auth/google/url` and `/api/auth/google/callback`, and the `state` parameter was generated without server-side storage or callback validation (CSRF / login fixation risk).
  - **Fix applied:** `GOOGLE_REDIRECT_URI` is now read exclusively from the backend environment; `state` is generated with `secrets.token_urlsafe(32)`, stored in a 5-minute TTL server-side store, and validated/consumed once on callback.

### 3. CORS Configuration
- **Status:** Fixed (pre-Phase 2)
- **Location:** `backend/app/main.py` (`CORS_ORIGINS`, `CORSMiddleware`).
- **Details:** Origins are parsed from `CORS_ORIGINS` (comma-separated, whitespace-trimmed, trailing-slash-stripped, empty entries and `"*"` excluded) with `allow_credentials=True` and explicit `allow_methods`/`allow_headers`.

### 4. JWT and Session Security
- **Finding F-05 (High — Needs decision):**
  - **Location:** `backend/app/services/auth_service.py` (lines 64–74, 158–215), `backend/app/main.py` (`/api/auth/logout`).
  - **Risk:** `users` table has no `token_version` column, and `/api/auth/logout` is stateless. Stolen JWTs remain valid until `exp` (60 minutes) even after logout or password change.
  - **Proposed Fix:** Add `token_version INTEGER NOT NULL DEFAULT 1` to `users`, embed `tv` in JWT claims, verify `tv` in `get_current_user`, and increment `token_version` on logout/password change. *(Requires DB schema change — needs user approval.)*

### 5. Token Storage
- **Finding F-02 (High — Needs decision):**
  - **Location:** `frontend/src/services/auth.js` (`TOKEN_KEY = 'vidhi_auth_token'`), `frontend/src/services/apiClient.js`, `backend/app/main.py`.
  - **Risk:** Storing the JWT in `localStorage` makes it readable by any JavaScript running on the page (XSS impact: full account takeover).
  - **Proposed Fix:** Move JWT to an `httpOnly`, `Secure`, `SameSite=None` (required for cross-site Render static site ↔ Render web service) cookie set by the backend, and add double-submit CSRF token protection for state-changing requests. *(Requires frontend auth flow & cookie/CORS changes — needs user approval.)*

### 6. Passwords
- **Finding F-11a (Medium — Needs decision / Phase 2):**
  - **Location:** `backend/app/main.py` (`RegisterRequest`, lines 343–347), `backend/app/services/auth_service.py` (`hash_password`, `verify_password`).
  - **Risk:** Passwords are hashed with `bcrypt` (12 rounds, 72-byte clamp), which is strong, and never logged. However, `RegisterRequest` allows 6-character passwords and does not reject common passwords (e.g., `123456`, `password`).
  - **Proposed Fix:** Enforce `min_length=8` and reject a list of top common passwords on registration.

### 7. Account Abuse, Rate Limiting, Lockout & CAPTCHA
- **Finding F-06 (High — Open):**
  - **Location:** `backend/app/main.py` (`/api/auth/login`, `/api/auth/register`).
  - **Risk:** `slowapi` rate limits IP addresses (`5/minute` on login, `3/minute` on register), but distributed credential-stuffing against a single email address is not slowed down by per-account progressive lockout/delay, and there is no optional Cloudflare Turnstile hook.
  - **Proposed Fix:** Add in-memory (or DB-backed) progressive per-email failed-login delay/lockout (e.g., 5 failed attempts → 15-minute cooldown) and an optional Cloudflare Turnstile verification hook that is disabled unless `TURNSTILE_SECRET_KEY` is configured.

### 8. Email Verification & Password Reset
- **Finding F-11b (Medium — Needs decision):**
  - **Location:** `backend/app/main.py` (`/api/auth/register`), `backend/app/services/auth_service.py`.
  - **Risk:** Users can register with any email address without verifying ownership, and there is no password reset flow.
  - **Proposed Fix:** Add `email_verified` and hashed single-use `password_reset_tokens` (15-minute expiry) if an email provider (e.g., Resend/SMTP) is configured. *(Requires DB schema change and email provider — needs user approval.)*

### 9. Prompt Injection
- **Finding F-04 (High — Open):**
  - **Location:** `backend/app/services/gemini_service.py` (`_build_unified_prompt` lines 173–196, `analyze_uploaded_legal_document` lines 356–374), `backend/app/services/timeline_service.py`, `backend/app/services/criminal_case_analyzer.py`, `backend/app/services/efir_service.py`.
  - **Risk:** User questions, uploaded document text, and filenames are interpolated directly into the same prompt string as system instructions without explicit untrusted-data delimiters or instructions telling Gemini to ignore commands inside user/document content.
  - **Proposed Fix:** Separate system instructions via `system_instruction` (where supported) or strict XML/tag delimiters (`<untrusted_user_question>`, `<untrusted_document_content>`), add explicit anti-injection instructions, sanitize filenames in prompts, and cap all prompt inputs.

### 10. AI Output Handling (XSS)
- **Finding F-12 (Low/Medium — Open):**
  - **Location:** `frontend/src/components/AskVidhiModal.jsx` (lines 979, 1217).
  - **Risk:** `dangerouslySetInnerHTML` and `innerHTML` are **not** used anywhere in `frontend/src/`. AI output is rendered as plain text inside React JSX (which auto-escapes HTML). However, if Markdown/HTML rendering is ever added, XSS would become possible without sanitization.
  - **Proposed Fix:** Add a lightweight client-side sanitizer/helper (or `dompurify` if HTML/Markdown rendering is used) and document the invariant that raw HTML rendering is prohibited.

### 11. Content Security Policy and Security Headers
- **Finding F-08 (Medium — Open):**
  - **Location:** `frontend/public/` (missing `_headers` file), `backend/app/main.py` (`SecurityHeadersMiddleware` lines 185–198).
  - **Risk:** The backend sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` (when HTTPS/`X-Forwarded-Proto: https`). However, the Render Static Site (`frontend`) has no `_headers` file defining a Content Security Policy (`Content-Security-Policy`), leaving the frontend without CSP protection against injected scripts or framing.
  - **Proposed Fix:** Create `frontend/public/_headers` with a strict CSP (`default-src 'self'`, `connect-src 'self' https://vidhi-ai-backend-v1w7.onrender.com https://accounts.google.com`, `frame-ancestors 'none'`, etc.) and `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.

### 12. Production Hardening
- **Status:** Fixed (pre-Phase 2)
- **Location:** `backend/app/main.py` (lines 136–146, 202–228, 1639–1643).
- **Details:** `/docs`, `/redoc`, and `/openapi.json` are disabled when `ENV=production`; `global_exception_handler` logs stack traces server-side and returns `{"detail": "Internal server error"}`; `RequestSizeLimitMiddleware` caps JSON (1 MB) and multipart uploads (10 MB); `reload` is disabled in production.

### 13. File Uploads
- **Finding F-09 (Medium — Open):**
  - **Location:** `backend/app/main.py` (`analyze_document` lines 758–830, `generate_timeline_endpoint` lines 1560–1595), `backend/app/services/timeline_service.py` (lines 120–165).
  - **Risk:** Uploads are processed in memory (not saved to a public directory) and filenames are sanitized, with a 5 MB limit. However:
    1. File type is checked only by extension (`.pdf`, `.txt`), not by magic bytes (`%PDF-` header for PDFs, UTF-8/text check for `.txt`).
    2. There is no PDF page-count cap (e.g., max 50 pages), allowing CPU/memory exhaustion via crafted multi-thousand-page PDFs.
    3. `generate_timeline_endpoint` uses `Path(upload_file.filename).name` without stripping non-alphanumeric characters like `analyze_document` does.
  - **Proposed Fix:** Validate PDF magic bytes (`b"%PDF-"`), reject binary/NUL bytes in `.txt`, enforce a max PDF page limit (e.g., 50 pages), and consistently sanitize filenames.

### 14. AI Cost Abuse
- **Finding F-07 (High — Needs decision):**
  - **Location:** `backend/app/main.py` (`/api/ask`, `/api/documents/analyze`, `/api/analyze-case`, `/api/efir/*`, `/api/timeline/*`).
  - **Risk:** IP-based `slowapi` rate limits (`10–20/minute`) do not prevent a user from rotating IPs or making thousands of Gemini calls per day, risking unexpected Google Cloud billing.
  - **Proposed Fix:** Enforce a server-side per-user (and per-IP fallback for anonymous `/api/ask`) daily Gemini call quota, plus configure a hard spending cap / budget alert in Google Cloud Console.

### 15. Personal Data & Privacy (India's DPDP Act 2023)
- **Finding F-10 (Medium — Open / Needs decision):**
  - **Location:** `backend/app/main.py` (lines 895, 978, 1002, 1187), `backend/app/services/auth_service.py`, `frontend/src/components/`.
  - **Risk:**
    1. `main.py` logs `Query='{question[:60]}'` and `query '{query_str}'` (which may contain personal details or case facts) and `user.id` in application logs.
    2. Users have no self-service endpoint/UI to delete their account and all associated `chat_history` / `saved_bookmarks` (`DELETE /api/auth/me` or `/api/account`).
    3. There is no privacy notice / consent step at registration or before submitting sensitive legal facts.
  - **Proposed Fix:** Redact query text and PII from server logs (log only query length/language/scope); add `DELETE /api/auth/me` (needs user approval); add a concise privacy notice link/consent note (needs user approval for UI copy).

### 16. Database Access
- **Finding F-15 (Low / Info — Open):**
  - **Location:** `backend/app/services/auth_service.py`, `backend/app/services/case_library_service.py`.
  - **Details:** All SQLite queries use parameterized `?` placeholders—no string-formatted user input was found in SQL queries, and SQL errors are not returned to clients. SQLite is a local file (`data/users.db`, `data/cases.db`) without per-user DB roles.

### 17. Dependencies
- **Finding F-13 (Medium — Open):**
  - **Frontend (`npm audit`):** 5 vulnerabilities (3 moderate, 1 high, 1 critical):
    - `postcss-selector-parser` `<=6.1.5` (moderate, CPU exhaustion) — fixable via `npm audit fix`.
    - `semver` `6.0.0 - 6.3.1` (moderate, ReDoS) — fixable via `npm audit fix`.
    - `source-map-js` `1.0.0 - 1.2.1` (high, DoS) — fixable via `npm audit fix`.
    - `esbuild` `<=0.24.2` / `vite` `<=6.4.5` (moderate, dev server request exposure) — requires major upgrade (`vite@8.x`).
    - *(1 critical reported in summary; inspect full `npm audit` tree before upgrading.)*
  - **Backend (`pip`):** `pip-audit` is not installed in `backend/venv`; `pip list --outdated` timed out on network/index lookup. Installed security-relevant packages should be audited with `pip-audit` once installed or in CI.

### 18. Frontend Error Handling
- **Status:** Fixed (pre-Phase 2)
- **Location:** `frontend/src/services/apiClient.js`, `frontend/src/App.jsx`.
- **Details:** Replaced generic `"Cannot connect"` errors with specific messages for offline, 60s timeout, `401`, `403`, `429`, and `5xx`, plus 2 exponential-backoff retries on network/502/503/504 errors and a `"Server is waking up, this can take up to a minute…"` banner after 4s for Render free-tier cold starts.
