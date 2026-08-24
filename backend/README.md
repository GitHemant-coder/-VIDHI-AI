# AI Legal Assistant - Backend

FastAPI backend service for the **AI-Powered Criminal Law Assistant for India** (focusing on Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita, Bharatiya Sakshya Adhiniyam, and the Constitution of India).

---

## 📁 Directory Structure

```text
backend/
├── app/
│   ├── __init__.py
│   └── main.py          # FastAPI application initialization & endpoints
├── requirements.txt      # Python dependencies
└── README.md             # Backend setup & documentation guide
```

---

## 🚀 Quickstart Guide

### 1. Create & Activate Virtual Environment

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

---

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

---

### 3. Run the Development Server

```bash
uvicorn app.main:app --reload
```
or run directly via Python:
```bash
python app/main.py
```

The server will start at: `http://127.0.0.1:8000`

---

## 🧪 Testing Endpoints

- **Health Check API**: `GET http://127.0.0.1:8000/api/health`
  - Expected JSON Response:
    ```json
    {
      "status": "ok",
      "message": "AI Legal Assistant backend is running"
    }
    ```

- **Interactive Swagger Documentation**: `http://127.0.0.1:8000/docs`
- **ReDoc Documentation**: `http://127.0.0.1:8000/redoc`

---

## 🏗️ Future Architecture Roadmap

This foundation is structured to support seamless integration of:
1. **Document Ingestion & Parsing**: Extraction of text & sections from legal PDFs in `legal_documents/`.
2. **RAG (Retrieval-Augmented Generation)**: Vector embeddings & similarity search for legal queries.
3. **LLM Integration**: AI reasoning layer for legal query answering & citations.
4. **Authentication & User Profiles**: User authorization and persistent sessions.
5. **Frontend API Integration**: Connecting React / Next.js frontend with CORS middleware.
