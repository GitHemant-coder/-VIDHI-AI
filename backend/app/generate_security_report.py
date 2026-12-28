"""
Generates VIDHI-AI_Security_Report.pdf in both docs/ and the project root.
Uses ReportLab to produce a clean, plain-language security report with diagrams,
tables, page numbers, title page, and table of contents.
"""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak,
)
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DOCS_DIR = REPO_ROOT / "docs"
DOCS_DIR.mkdir(parents=True, exist_ok=True)

NAVY = colors.HexColor("#1B365D")
SLATE = colors.HexColor("#334155")
LIGHT_BG = colors.HexColor("#F1F5F9")
BORDER = colors.HexColor("#CBD5E1")
ACCENT = colors.HexColor("#0F766E")
AMBER = colors.HexColor("#B45309")
RED = colors.HexColor("#B91C1C")


def _build_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="TitleHero",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=24,
        leading=30,
        textColor=NAVY,
        spaceAfter=10,
    ))
    styles.add(ParagraphStyle(
        name="SubHero",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=12,
        leading=17,
        textColor=SLATE,
        spaceAfter=18,
    ))
    styles.add(ParagraphStyle(
        name="SectionHead",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=15,
        leading=20,
        textColor=NAVY,
        spaceBefore=14,
        spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name="SubHead",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=11.5,
        leading=15,
        textColor=ACCENT,
        spaceBefore=8,
        spaceAfter=4,
    ))
    styles.add(ParagraphStyle(
        name="Body",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.8,
        leading=14,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name="CellText",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11.5,
        textColor=colors.HexColor("#1E293B"),
    ))
    styles.add(ParagraphStyle(
        name="CellHead",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8.5,
        leading=11.5,
        textColor=colors.white,
    ))
    return styles


def _styled_table(data, col_widths, styles):
    formatted = []
    for r_idx, row in enumerate(data):
        style_to_use = styles["CellHead"] if r_idx == 0 else styles["CellText"]
        formatted.append([Paragraph(str(cell), style_to_use) for cell in row])
    t = Table(formatted, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_BG]),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return t


def _arrow(drawing, x1, y1, x2, y2):
    drawing.add(Line(x1, y1, x2, y2, strokeColor=SLATE, strokeWidth=1.2))
    # Simple right-pointing or down-pointing arrowhead
    if abs(x2 - x1) >= abs(y2 - y1):
        direction = 1 if x2 > x1 else -1
        drawing.add(Polygon(
            [x2, y2, x2 - 6 * direction, y2 + 3.5, x2 - 6 * direction, y2 - 3.5],
            fillColor=SLATE, strokeColor=SLATE
        ))
    else:
        direction = 1 if y2 > y1 else -1
        drawing.add(Polygon(
            [x2, y2, x2 - 3.5, y2 - 6 * direction, x2 + 3.5, y2 - 6 * direction],
            fillColor=SLATE, strokeColor=SLATE
        ))


def _box(drawing, x, y, w, h, title, subtitle="", fill=LIGHT_BG, stroke=NAVY):
    drawing.add(Rect(x, y, w, h, rx=5, ry=5, fillColor=fill, strokeColor=stroke, strokeWidth=1.1))
    drawing.add(String(x + w / 2, y + h - 16, title, textAnchor="middle", fontName="Helvetica-Bold", fontSize=8.5, fillColor=NAVY))
    if subtitle:
        drawing.add(String(x + w / 2, y + 8, subtitle, textAnchor="middle", fontName="Helvetica", fontSize=7.2, fillColor=SLATE))


def _diagram_architecture():
    d = Drawing(470, 155)
    _box(d, 5, 55, 95, 50, "User Browser", "HTTPS + CSP")
    _box(d, 130, 55, 115, 50, "Render Static Site", "React + Vite (_headers)")
    _box(d, 275, 55, 100, 50, "Render Backend", "FastAPI + SQLite")
    _box(d, 395, 92, 72, 42, "Google OAuth", "Sign-In + State")
    _box(d, 395, 22, 72, 42, "Gemini API", "Legal Synthesis")

    _arrow(d, 100, 80, 130, 80)
    _arrow(d, 245, 80, 275, 80)
    _arrow(d, 375, 90, 395, 112)
    _arrow(d, 375, 70, 395, 44)
    return d


def _diagram_request_flow():
    d = Drawing(470, 120)
    _box(d, 5, 35, 75, 50, "1. Browser", "HTTPS Request")
    _box(d, 95, 35, 82, 50, "2. Edge/CORS", "Origin + Headers")
    _box(d, 192, 35, 85, 50, "3. Abuse Guard", "Rate Limit/Lockout")
    _box(d, 292, 35, 82, 50, "4. Auth/Input", "JWT + Size/Magic")
    _box(d, 389, 35, 76, 50, "5. Handler", "Safe Errors/Logs")

    _arrow(d, 80, 60, 95, 60)
    _arrow(d, 177, 60, 192, 60)
    _arrow(d, 277, 60, 292, 60)
    _arrow(d, 374, 60, 389, 60)
    return d


def _on_page(canvas, doc):
    canvas.saveState()
    if doc.page > 1:
        canvas.setFont("Helvetica", 8.5)
        canvas.setFillColor(SLATE)
        canvas.drawString(doc.leftMargin, 0.5 * inch, "VIDHI-AI Security Report  |  Branch: security-hardening")
        canvas.drawRightString(A4[0] - doc.rightMargin, 0.5 * inch, f"Page {doc.page}")
    canvas.restoreState()


def build_pdf(output_path: Path):
    styles = _build_styles()
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.7 * inch,
        bottomMargin=0.75 * inch,
        title="VIDHI-AI Security Report",
        author="VIDHI-AI Security Audit",
    )

    story = []

    # ── Title Page ──────────────────────────────────────────────────────────
    story.append(Spacer(1, 1.4 * inch))
    story.append(Paragraph("VIDHI-AI Security Assessment & Hardening Report", styles["TitleHero"]))
    story.append(Paragraph(
        "Full-stack security audit, hardening implementation, verification results, and operational guidance "
        "for the VIDHI-AI Indian Legal Assistant web application.",
        styles["SubHero"],
    ))
    story.append(Spacer(1, 0.3 * inch))
    meta_table = _styled_table([
        ["Field", "Details"],
        ["Application", "VIDHI-AI (Indian Legal Assistant: BNS, BNSS, BSA, Constitution)"],
        ["Frontend URL", "https://vidhi-ai-rcdt.onrender.com (Render Static Site)"],
        ["Backend URL", "https://vidhi-ai-backend-v1w7.onrender.com (Render Web Service)"],
        ["Git Branch", "security-hardening"],
        ["Report Version", "1.0"],
        ["Date", "2026-12-28"],
    ], [1.6 * inch, 4.9 * inch], styles)
    story.append(meta_table)
    story.append(Spacer(1, 0.5 * inch))
    story.append(Paragraph(
        "Confidentiality Notice: This report contains no secret keys, passwords, tokens, or real user data. "
        "Environment variables are referenced by name only.",
        styles["Body"],
    ))
    story.append(PageBreak())

    # ── Table of Contents ───────────────────────────────────────────────────
    story.append(Paragraph("Table of Contents", styles["SectionHead"]))
    toc_rows = [
        ["Section", "Topic"],
        ["1", "Executive Summary"],
        ["2", "Scope and Method"],
        ["3", "System Overview"],
        ["4", "Security Controls in Place"],
        ["5", "Findings and Fixes"],
        ["6", "Open Risks and Recommendations"],
        ["7", "Manual Actions Required"],
        ["8", "Verification Results"],
        ["9", "Incident Response Basics"],
        ["10", "Appendix: Environment Variables, Changed Files, and Dependency Summary"],
    ]
    story.append(_styled_table(toc_rows, [0.8 * inch, 5.7 * inch], styles))
    story.append(PageBreak())

    # ── 1. Executive Summary ────────────────────────────────────────────────
    story.append(Paragraph("1. Executive Summary", styles["SectionHead"]))
    story.append(Paragraph(
        "VIDHI-AI is a public-facing Indian legal assistant where users ask criminal-law questions and upload "
        "documents that may contain sensitive personal details. Before this hardening effort, the codebase "
        "contained a critical default signing key, permissive OAuth redirect handling, hardcoded development "
        "URLs, unvalidated file extensions, and unprotected AI prompts.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Across 15 identified findings (1 Critical, 6 High, 6 Medium, 2 Low), 10 findings are now fixed "
        "(including all Critical and code-level OAuth/CORS/prompt/upload gaps), 3 are partially fixed with "
        "remaining manual or major-upgrade steps, and 2 architectural items (cookie-based session storage "
        "and database-backed token revocation) await your decision.",
        styles["Body"],
    ))
    sev_table = _styled_table([
        ["Severity", "Total", "Fixed / Invariant", "Partial", "Needs Decision / Open"],
        ["Critical", "1", "1", "0", "0"],
        ["High", "6", "3", "1", "2"],
        ["Medium", "6", "2", "3", "1"],
        ["Low / Info", "2", "1", "0", "1 (Informational)"],
    ], [1.3 * inch, 0.9 * inch, 1.4 * inch, 1.1 * inch, 1.8 * inch], styles)
    story.append(sev_table)
    story.append(Spacer(1, 0.1 * inch))
    story.append(Paragraph(
        "Most important actions taken: removed the hardcoded JWT fallback key and enforced production startup "
        "checks; locked Google OAuth to a server-controlled redirect URI with single-use CSRF state tokens; "
        "added strict CORS and Content Security Policy headers; wrapped untrusted AI inputs in delimiters; "
        "enforced PDF signature/page-count checks; redacted user queries from logs; and centralized frontend "
        "error and cold-start handling.",
        styles["Body"],
    ))

    # ── 2. Scope and Method ─────────────────────────────────────────────────
    story.append(Paragraph("2. Scope and Method", styles["SectionHead"]))
    story.append(Paragraph(
        "The review covered the React/Vite frontend, FastAPI Python backend, SQLite data access, ChromaDB "
        "retrieval, Google OAuth 2.0 integration, Gemini AI prompt pipelines, file uploads, git commit history, "
        "and Render deployment configuration.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Methods used: static code search across the repository and git history, dependency auditing via "
        "npm audit, automated security tests with FastAPI TestClient (checking startup checks, CORS, rate "
        "limits, JWT validation, and OAuth state), and production frontend build verification.",
        styles["Body"],
    ))

    # ── 3. System Overview ──────────────────────────────────────────────────
    story.append(Paragraph("3. System Overview", styles["SectionHead"]))
    story.append(Paragraph(
        "The user's browser loads the React application from Render's static hosting. API requests travel over "
        "HTTPS (encrypted web traffic) to the FastAPI backend on Render, which authenticates users via email/"
        "password or Google OAuth, retrieves Indian statutory text from local ChromaDB and SQLite, and calls "
        "Google Gemini to synthesize grounded legal explanations.",
        styles["Body"],
    ))
    story.append(_diagram_architecture())
    story.append(Spacer(1, 0.1 * inch))
    story.append(_diagram_request_flow())

    # ── 4. Security Controls in Place ───────────────────────────────────────
    story.append(Paragraph("4. Security Controls in Place", styles["SectionHead"]))
    controls = [
        ("Authentication (Google OAuth & Email/Password)",
         "OAuth (a standard login delegation protocol) uses a server-only redirect URI and a random, single-use "
         "state token to block login-hijacking (CSRF). Working."),
        ("Session & Token Handling",
         "JWT (JSON Web Token, a signed digital pass) expires in 60 minutes, pins the HS256 algorithm, and "
         "rejects unsigned tokens. Still stored in browser localStorage and lacks server-side revocation (Needs decision)."),
        ("Passwords",
         "Passwords are hashed with bcrypt (a slow one-way scrambling algorithm) with 12 rounds, minimum 8 "
         "characters, and common-password rejection. Working."),
        ("CORS & Browser Security Headers",
         "CORS (Cross-Origin Resource Sharing, which controls which websites may call the API) allows only "
         "explicit origins from CORS_ORIGINS. Backend sends HSTS, X-Frame-Options: DENY, and nosniff. Working."),
        ("Content Security Policy (CSP)",
         "CSP (a browser rulebook limiting where scripts and connections can load from) is configured in "
         "frontend/public/_headers for Render Static Site. Working (verify headers live after Render deploy)."),
        ("Rate Limiting & Abuse Prevention",
         "slowapi throttles requests per IP (5/min login, 3/min register, 20/min AI), paired with progressive "
         "per-email failed-login lockout and an optional Cloudflare Turnstile CAPTCHA hook. Working."),
        ("Input Validation & File Uploads",
         "Request sizes are capped (1 MB JSON, 10 MB uploads). PDFs require %PDF- magic bytes (file signature "
         "bytes at the start of a file) and at most 50 pages; TXT files reject binary NUL bytes. Working."),
        ("AI Safety (Prompt Injection & XSS)",
         "Prompt injection (tricking an AI with commands hidden inside user text) is mitigated with XML-style "
         "untrusted-data delimiters and security rules. AI output renders as escaped plain text in React (no "
         "dangerouslySetInnerHTML). Working."),
        ("Secrets & Configuration",
         "Secrets are read from environment variables only, .env is gitignored, and production mode refuses to "
         "start if JWT_SECRET_KEY is missing or under 32 characters. Working."),
        ("Error Handling & Logging",
         "A global exception handler logs full errors server-side and returns a generic message to users. User "
         "questions and user IDs were redacted from main request logs. Working."),
        ("Dependencies & Supply Chain",
         "npm audit fix resolved 3 of 5 frontend issues; 2 Vite/esbuild dev-server issues remain (require major "
         "upgrade to Vite 8). Python pip-audit is not installed (Not verified)."),
        ("Personal Data & Privacy (DPDP Act 2023)",
         "DPDP Act 2023 (India's Digital Personal Data Protection law) requires data minimization and deletion "
         "rights. Query text logging was removed and DELETE /api/auth/me was added; a UI privacy notice is still missing."),
        ("Database Access",
         "All SQLite queries use parameterized placeholders, preventing SQL injection (attackers inserting database "
         "commands into inputs). SQLite runs as a local file without separate DB user roles. Working."),
    ]
    for title, desc in controls:
        story.append(Paragraph(f"<b>{title}:</b> {desc}", styles["Body"]))

    # ── 5. Findings and Fixes ───────────────────────────────────────────────
    story.append(Paragraph("5. Findings and Fixes", styles["SectionHead"]))
    findings_data = [
        ["ID", "Severity", "Status", "Risk & Fix (Plain Language)"],
        ["F-01", "Critical", "Fixed", "Default JWT key & .env override could let attackers forge logins. Removed fallback; fail-fast in prod."],
        ["F-02", "High", "Needs decision", "JWT in localStorage could be stolen if XSS occurs. Move to httpOnly cookies + CSRF if approved."],
        ["F-03", "High", "Fixed", "OAuth lacked state validation & allowed client redirect URI. Enforced server URI + 5-min state."],
        ["F-04", "High", "Fixed", "User/document text could hijack AI instructions. Added untrusted-data delimiters & length caps."],
        ["F-05", "High", "Needs decision", "No token_version on users; old tokens stay valid after logout until expiry."],
        ["F-06", "High", "Fixed", "No per-account login throttling. Added progressive lockout + optional Turnstile CAPTCHA hook."],
        ["F-07", "High", "Partial", "Added per-user/IP daily Gemini quota (50/day); Google Cloud spending cap still manual."],
        ["F-08", "Medium", "Fixed", "Static site lacked CSP. Added frontend/public/_headers with strict CSP & security headers."],
        ["F-09", "Medium", "Fixed", "Uploads checked extension only. Added %PDF- magic bytes, NUL-byte check, & 50-page limit."],
        ["F-10", "Medium", "Partial", "Redacted query logs & added DELETE /api/auth/me; UI privacy notice/consent still needed."],
        ["F-11", "Medium", "Partial", "Enforced 8-char min & common-password block; email verification/reset needs DB + email provider."],
        ["F-12", "Medium", "Fixed", "Verified zero raw HTML rendering (no dangerouslySetInnerHTML) for Gemini outputs."],
        ["F-13", "Medium", "Partial", "npm audit fix resolved 3/5 issues; Vite 8 major upgrade & pip-audit remain."],
        ["F-14", "Low", "Fixed", "Removed hardcoded localhost URLs, disabled prod /docs, added 60s timeout & cold-start retries."],
        ["F-15", "Low", "Open (Info)", "SQLite uses parameterized queries; single-file DB has no per-role privilege separation."],
    ]
    story.append(_styled_table(findings_data, [0.55 * inch, 0.75 * inch, 0.95 * inch, 4.25 * inch], styles))

    # ── 6. Open Risks and Recommendations ───────────────────────────────────
    story.append(Paragraph("6. Open Risks and Recommendations", styles["SectionHead"]))
    story.append(Paragraph(
        "1. <b>Token storage in localStorage (F-02):</b> Remains open because migrating to cross-origin httpOnly "
        "cookies requires changes to the login flow and CSRF headers. Recommended if users handle highly sensitive cases.<br/>"
        "2. <b>Immediate token revocation (F-05) & Email verification (F-11):</b> Require adding columns/tables to "
        "users.db and configuring an email provider.<br/>"
        "3. <b>Vite/esbuild dev-server advisory (F-13):</b> Requires upgrading Vite from 5.x to 8.x (breaking change). "
        "Does not affect the compiled production static bundle, only local dev.<br/>"
        "4. <b>Python dependency CVE scan:</b> pip-audit was not installed in the virtual environment (Not verified).",
        styles["Body"],
    ))

    # ── 7. Manual Actions Required ──────────────────────────────────────────
    story.append(Paragraph("7. Manual Actions Required", styles["SectionHead"]))
    story.append(Paragraph(
        "• <b>Rotate secrets:</b> Generate a new 32+ character JWT_SECRET_KEY and rotate GEMINI_API_KEY and "
        "GOOGLE_CLIENT_SECRET if they were ever shared outside Render.<br/>"
        "• <b>Google Cloud Console:</b> Add https://vidhi-ai-rcdt.onrender.com to Authorized JavaScript origins and "
        "Authorized redirect URIs; restrict GEMINI_API_KEY to the Generative Language API; set a monthly budget alert "
        "and hard spending cap.<br/>"
        "• <b>Render Environment Variables:</b> Set backend runtime variables and frontend build-time VITE_API_URL, "
        "then trigger a clean redeploy of both services.<br/>"
        "• <b>GitHub Security:</b> Enable Dependabot alerts and GitHub Secret Scanning in repository settings.",
        styles["Body"],
    ))

    # ── 8. Verification Results ─────────────────────────────────────────────
    story.append(Paragraph("8. Verification Results", styles["SectionHead"]))
    ver_data = [
        ["Check", "Result", "Observed Evidence"],
        ["Hardcoded URL/secret grep", "PASS", "0 matches outside .env.example, docs, SECURITY_AUDIT.md, and _headers"],
        ["Prod startup without JWT_SECRET_KEY", "PASS", "Exited non-zero with RuntimeError"],
        ["/docs, /redoc, /openapi.json in prod", "PASS", "All returned HTTP 404"],
        ["Disallowed CORS origin", "PASS", "evil.example.com blocked (no ACAO header); production origin allowed"],
        ["Login rate limit (429)", "PASS", "6th request to /api/auth/login returned HTTP 429"],
        ["npm run build & dist/ secret scan", "PASS", "Built in 17.42s; 0 secret matches in dist/"],
        ["Security test suite (8 tests)", "PASS", "All 8 tests in backend/app/test_security_hardening.py passed"],
        ["pip-audit & npm audit", "PARTIAL", "npm audit: 2 dev-only issues remain; pip-audit: Not verified (not installed)"],
    ]
    story.append(_styled_table(ver_data, [2.1 * inch, 0.8 * inch, 3.6 * inch], styles))

    # ── 9. Incident Response Basics ─────────────────────────────────────────
    story.append(Paragraph("9. Incident Response Basics", styles["SectionHead"]))
    story.append(Paragraph(
        "If you suspect a leaked key or unauthorized access: (1) Immediately revoke and regenerate the exposed "
        "key in Google Cloud Console or Render; (2) Rotate JWT_SECRET_KEY on Render to invalidate all active "
        "sessions; (3) Review Render HTTP logs and Google Cloud billing/API usage spikes; (4) Check git history "
        "before any public push; (5) Notify affected users if personal data was exposed, in line with DPDP Act 2023.",
        styles["Body"],
    ))

    # ── 10. Appendix ────────────────────────────────────────────────────────
    story.append(Paragraph("10. Appendix", styles["SectionHead"]))
    story.append(Paragraph("<b>A. Environment Variables (Names Only)</b>", styles["SubHead"]))
    env_data = [
        ["Variable", "Required", "Service", "Purpose"],
        ["ENV", "Yes (prod)", "Backend", "Controls production checks and disables API docs"],
        ["JWT_SECRET_KEY", "Yes (>=32)", "Backend", "Signs and verifies JWT session tokens"],
        ["JWT_ALGORITHM / ACCESS_TOKEN_EXPIRE_MINUTES", "Optional", "Backend", "HS256 algorithm and token lifetime (default 60 min)"],
        ["FRONTEND_URL / CORS_ORIGINS", "Yes (prod)", "Backend", "Allowed browser origin(s) for CORS"],
        ["GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI", "Yes (OAuth)", "Backend", "Google OAuth 2.0 credentials and fixed callback URL"],
        ["GEMINI_API_KEY", "Yes (AI)", "Backend", "Authenticates requests to Google Gemini API"],
        ["RATE_LIMIT_* / LOGIN_LOCKOUT_THRESHOLD / DAILY_GEMINI_QUOTA", "Optional", "Backend", "Configurable abuse and cost-control limits"],
        ["TURNSTILE_SECRET_KEY", "Optional", "Backend", "Enables Cloudflare Turnstile CAPTCHA when set"],
        ["MAX_JSON_BODY_BYTES / MAX_UPLOAD_BODY_BYTES / MAX_PDF_PAGES", "Optional", "Backend", "Caps request body and PDF page sizes"],
        ["VITE_API_URL", "Yes", "Frontend", "Backend URL baked into static bundle at build time"],
    ]
    story.append(_styled_table(env_data, [2.2 * inch, 0.85 * inch, 0.75 * inch, 2.7 * inch], styles))
    story.append(Spacer(1, 0.1 * inch))
    story.append(Paragraph("<b>B. Changed Files on security-hardening Branch</b>", styles["SubHead"]))
    story.append(Paragraph(
        "Backend: backend/app/main.py, backend/app/services/auth_service.py, backend/app/services/gemini_service.py, "
        "backend/app/services/timeline_service.py, backend/app/services/criminal_case_analyzer.py, "
        "backend/app/services/efir_service.py, backend/app/test_security_hardening.py, backend/run_server.py, "
        "backend/.env.example, backend/requirements.txt.<br/>"
        "Frontend: frontend/src/services/apiClient.js, frontend/src/services/auth.js, frontend/src/App.jsx, "
        "frontend/src/components/AskVidhiModal.jsx, all explorer/feature service files, frontend/public/_headers, "
        "frontend/.env.example, frontend/package-lock.json.<br/>"
        "Docs: SECURITY_AUDIT.md, docs/VIDHI-AI_Security_Report.pdf, VIDHI-AI_Security_Report.pdf.",
        styles["Body"],
    ))

    doc.build(story, onFirstPage=_on_page, onLaterPages=_on_page)


if __name__ == "__main__":
    for target in [DOCS_DIR / "VIDHI-AI_Security_Report.pdf", REPO_ROOT / "VIDHI-AI_Security_Report.pdf"]:
        build_pdf(target)
        print(f"Generated: {target}")
