# ⚖️ VIDHI – AI-Powered Legal Assistant for Indian Criminal Law

**VIDHI** is a full-stack, document-grounded AI legal information assistant focused on India's criminal law framework—**Bharatiya Nyaya Sanhita (BNS), 2023**, **Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023**, **Bharatiya Sakshya Adhiniyam (BSA), 2023**, and the **Constitution of India**.

It combines **Retrieval-Augmented Generation (RAG)** with **ChromaDB**, multilingual semantic embeddings (`intfloat/multilingual-e5-small`), and **Google Gemini** (`google-genai`) so that explanations, comparisons, case analyses, E-FIR guidance, and evidence timelines are grounded strictly in verified statutory text rather than unverified LLM memory.

> ⚠️ **Legal Disclaimer**: VIDHI is built for educational and informational purposes only. It is **not** a substitute for professional legal advice, legal representation, or consultation with a qualified advocate.

---

## ✅ What Is Completed Till Now

### 1. Legal Corpus Processing, Validation & Vector Indexing
All four primary legal texts have been parsed from official PDFs (`legal_documents/`), validated into structured JSON (`data/processed/`), and indexed into persistent ChromaDB collections (`data/vector_db/`):

| Corpus | Parsed & Validated File | Count | ChromaDB Collection | Status |
| :--- | :--- | :---: | :--- | :--- |
| **Bharatiya Nyaya Sanhita, 2023 (BNS)** | `data/processed/bns_sections.json` | **358** sections | `legal_sections` | ✅ Indexed & Active in RAG + Explorer |
| **Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)** | `data/processed/bnss_sections.json` | **531** sections | `legal_sections_bnss` | ✅ Indexed & Active in RAG + Explorer |
| **Bharatiya Sakshya Adhiniyam, 2023 (BSA)** | `data/processed/bsa_sections.json` | **170** sections | `legal_sections_bsa` | ✅ Indexed & Active in RAG + Explorer |
| **Constitution of India** | `data/processed/constitution_articles.json` | **505** articles | `constitution_articles` | ✅ Indexed & Active in PDF Viewer + Card |

### 2. Core AI & RAG Pipeline (`backend/app/services/`)
- **Multilingual Semantic Search** (`embedding_service.py`, `vector_store.py`): Singleton `intfloat/multilingual-e5-small` (384-dim embeddings with E5 `query:` / `passage:` prefixes) pre-warmed at FastAPI startup alongside all 4 ChromaDB collections.
- **Query Scope Routing** (`query_scope.py`): Classifies incoming legal queries across `bns`, `bnss`, `bsa`, or out-of-scope domains before retrieval.
- **Act-Specific Retrievers** (`retriever.py`, `bnss_retriever.py`, `bsa_retriever.py`, `offence_aliases.py`): Semantic retrieval enhanced with offence alias mapping and section-number matching.
- **Grounded Synthesis & Multilingual Output** (`gemini_service.py`): Uses `google-genai` (`gemini-3.5-flash` / `gemini-3.6-flash`) solely as a grounded synthesis and translation layer to generate both a **Full Answer** and **Short Answer** in **English (`en`)**, **Hindi (`hi`)**, or **Marathi (`mr`)** with verified source citations.

### 3. Specialized Legal Modules & Tools
- **Ask Vidhi (RAG Q&A + Document Analyzer)** (`AskVidhiModal.jsx`, `/api/ask`, `/api/documents/analyze`): Conversational legal Q&A with source cards, plus uploaded legal document analysis.
- **Statutory Code Explorers & Comparison**:
  - **BNS Explorer** (`BnsExplorerModal.jsx`, `bns_explorer_service.py`) — browse/search all 358 BNS sections.
  - **BNSS Explorer** (`BnssExplorerModal.jsx`, `bnss_explorer_service.py`) — browse/search all 531 BNSS sections.
  - **BSA Explorer** (`BsaExplorerModal.jsx`, `bsa_explorer_service.py`) — browse/search all 170 BSA sections.
  - **BNS Section Comparison** (`BnsCompareModal.jsx`, `bns_comparison_service.py`) — side-by-side comparison of any two BNS sections.
- **Criminal Case Analyzer** (`CriminalCaseAnalyzerModal.jsx`, `criminal_case_analyzer.py`, `/api/analyze-case`): Analyzes an incident scenario and maps applicable **BNS**, **BNSS**, and **BSA** provisions.
- **Evidence Timeline Builder** (`EvidenceTimelineModal.jsx`, `timeline_service.py`, `/api/timeline/generate`, `/api/timeline/provisions`): Extracts chronological event timelines from uploaded case files (PDF/text) and maps relevant legal provisions.
- **E-FIR Guidance Assistant** (`EFIRAssistantModal.jsx`, `efir_service.py`, `/api/efir/*`): Analyzes incidents, provides official E-FIR filing steps, and generates structured E-FIR drafts.
- **Landmark Criminal Case Library** (`CaseLibraryModal.jsx`, `case_library_service.py`, `data/cases.db`, `/api/cases/*`): Local SQLite repository of landmark Supreme Court of India judgments (e.g., *D.K. Basu*, *Arnesh Kumar*, *Lalita Kumari*, *Satender Kumar Antil*, *Bhajan Lal*, *K.M. Nanavati*, *Selvi*, *Bachan Singh*, *Maneka Gandhi*, *Mukesh*, *Vishaka*, *Shah Bano*, *Sanjay Dutt*, *R.G. Kar*, *Union Carbide*, *Harish Rana*) linked to BNS/BNSS/Constitution sections, with 7 downloadable Supreme Court judgment PDFs served from `legal_documents/`.
- **Constitution of India Viewer** (`ConstitutionCard.jsx`, `ConstitutionViewerModal.jsx`, `ConstitutionVideoModal.jsx`): Interactive preview card and embedded PDF reader serving `Constitution.pdf`.

### 4. Authentication, User Persistence & Frontend UI
- **Auth & Persistence** (`auth_service.py`, `data/users.db`): Email/password registration & login (`bcrypt` + JWT via `pyjwt`), Google OAuth 2.0 flow, persistent **Chat History** (`/api/history`), and **Bookmarks** (`/api/bookmarks`).
- **Frontend Application** (`frontend/src/`): Built with **React 18**, **Vite**, **Tailwind CSS**, and **Lucide Icons**, featuring a collapsible navigation sidebar (`Sidebar.jsx`, `Ctrl+B` shortcut), top navigation bar with language switcher (`en` / `hi` / `mr`), user profile modal (`UserProfileModal.jsx`), and 14+ interactive feature modals.

### 5. Automated Tests & Validation Scripts
- Backend parser, validator, retriever, explorer, auth/case-library, E-FIR, timeline, and analyzer tests in `backend/app/test_*.py` (`20` test scripts), plus `validate_*.py` (`4` scripts) and `data/eval/` gold retrieval sets (`bns_retrieval_gold.json`, `bnss_retrieval_gold.json`).

---

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, Uvicorn, Pydantic, SQLite (`users.db`, `cases.db`), PyPDF
- **AI / RAG**: ChromaDB, `sentence-transformers` (`intfloat/multilingual-e5-small`), `google-genai` (Gemini `gemini-3.5-flash` / `gemini-3.6-flash`)
- **Auth**: `bcrypt`, `pyjwt`, `httpx` (Google OAuth 2.0)
- **Frontend**: React 18, Vite 5, Tailwind CSS 3, `lucide-react`

---

## 📁 Project Structure

```text
AI Legal Assistant/
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── auth_service.py             # JWT, bcrypt, Google OAuth, history & bookmarks (SQLite)
│   │   │   ├── bns_comparison_service.py   # Side-by-side BNS section comparison
│   │   │   ├── bns_explorer_service.py     # BNS 358-section search & lookup
│   │   │   ├── bnss_explorer_service.py    # BNSS 531-section search & lookup
│   │   │   ├── bsa_explorer_service.py     # BSA 170-section search & lookup
│   │   │   ├── bns_parser.py / bnss_parser.py / bsa_parser.py / constitution_parser.py
│   │   │   ├── retriever.py / bnss_retriever.py / bsa_retriever.py
│   │   │   ├── case_library_service.py     # Supreme Court Case Library (data/cases.db + PDFs)
│   │   │   ├── criminal_case_analyzer.py   # Scenario -> BNS/BNSS/BSA analysis
│   │   │   ├── efir_service.py             # E-FIR incident analysis, draft & filing steps
│   │   │   ├── timeline_service.py         # Evidence timeline extraction & provision mapping
│   │   │   ├── embedding_service.py        # Multilingual-E5-Small singleton
│   │   │   ├── gemini_service.py           # Grounded synthesis, translation & doc analysis
│   │   │   ├── offence_aliases.py          # Offence keyword aliases for retrieval
│   │   │   ├── pdf_extractor.py            # PDF text extraction helper
│   │   │   ├── query_scope.py              # Scope routing (BNS / BNSS / BSA)
│   │   │   ├── section_passage.py          # Embedding passage builder
│   │   │   └── vector_store.py             # ChromaDB persistent client & collections
│   │   ├── index_*.py                      # One-time ChromaDB indexing scripts (BNS/BNSS/BSA/Constitution)
│   │   ├── validate_*.py                   # Dataset validation scripts
│   │   ├── test_*.py                       # Unit & integration test scripts
│   │   └── main.py                         # FastAPI app, lifespan pre-warming & API routes
│   ├── .env.example                        # Backend environment template
│   ├── requirements.txt
│   └── run_server.py
├── frontend/
│   ├── public/assets/                      # Constitution.pdf, constitution.png, supremecourt.png
│   ├── src/
│   │   ├── components/                     # Navbar, Sidebar, HeroContent, Cards & 14+ Modals
│   │   ├── services/                       # API clients (auth, explorers, caseLibrary, efir, timeline, analyzer)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                      # Runs dev server on port 5174
├── data/
│   ├── processed/                          # Validated JSON corpora & validation reports
│   ├── vector_db/                          # Persistent ChromaDB store (4 collections)
│   ├── eval/                               # Retrieval evaluation gold datasets (BNS, BNSS)
│   ├── cases.db                            # SQLite landmark case library
│   └── users.db                            # SQLite users, chat history & bookmarks
├── legal_documents/                        # Raw statutory PDFs (BNS, BNSS, BSA, Constitution) & 7 SC judgment PDFs
├── research_paper/                         # Reference research PDFs
└── README.md
```

---

## 🚀 Setup & Running Locally

### 1. Backend Setup (FastAPI)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example` and configure your keys (`GEMINI_API_KEY`, `JWT_SECRET_KEY`, and optionally Google OAuth credentials):

```powershell
copy .env.example .env
```

Start the backend server (runs on `http://127.0.0.1:8000`):

```powershell
python run_server.py
```

- Swagger Docs: `http://127.0.0.1:8000/docs`
- Health Check: `GET http://127.0.0.1:8000/api/health`
- Gemini Health: `GET http://127.0.0.1:8000/api/gemini/health`

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

The frontend dev server runs on **`http://localhost:5174`** (configured in `frontend/vite.config.js`).

### 3. Re-indexing / Running Validation & Tests (Optional)
The processed JSONs and ChromaDB collections are already generated in `data/`. To re-validate or re-index from `backend/`:

```powershell
python -m app.validate_bns
python -m app.validate_bnss
python -m app.validate_bsa
python -m app.validate_constitution

python -m app.index_bns
python -m app.index_bnss
python -m app.index_bsa
python -m app.index_constitution
```

---

## 🔌 Main API Endpoints

| Area | Endpoints |
| :--- | :--- |
| **Health** | `GET /`, `GET /api/health`, `GET /api/gemini/health` |
| **Auth & User Data** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/auth/google/url`, `POST /api/auth/google/callback`, `POST /api/auth/google/token`, `/api/history*`, `/api/bookmarks*` |
| **RAG & Documents** | `POST /api/ask`, `POST /api/search`, `POST /api/scope`, `POST /api/documents/analyze` |
| **Statutory Explorers** | `GET /api/bns/sections`, `GET /api/bns/sections/{section_number}`, `GET /api/bns/compare`, `GET /api/bnss/sections*`, `GET /api/bsa/sections*` |
| **Case Library** | `GET /api/cases`, `GET /api/cases/categories`, `GET /api/cases/search`, `GET /api/cases/category/{category}`, `GET /api/cases/{case_id}`, `GET /api/cases/{case_id}/pdf` |
| **Analysis & Drafting** | `POST /api/analyze-case`, `POST /api/efir/analyze`, `POST /api/efir/draft`, `GET /api/efir/guidance`, `POST /api/timeline/generate`, `POST /api/timeline/provisions` |

---

## ⏳ Remaining / Future Work

- **Full UI Localization (`i18n`)**: AI responses already support English, Hindi, and Marathi, while `frontend/src/i18n.js` currently has placeholder translation dictionaries for static UI labels.
- **Constitution RAG Q&A Routing**: `constitution_articles` (`505` records) is indexed in ChromaDB and viewable via the Constitution PDF modal, while `/api/ask` currently routes queries across `bns`, `bnss`, and `bsa`.
- **Production Deployment & Hardening**: Environment-specific production URLs, build/hosting setup, and external case-source sync (`FutureExternalCaseSource` placeholder in `case_library_service.py`).
