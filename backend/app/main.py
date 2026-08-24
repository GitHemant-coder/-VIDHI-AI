from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Initialize FastAPI Application
app = FastAPI(
    title="AI-Powered Criminal Law Assistant API",
    description="Backend API for AI Legal Assistant specializing in Indian Criminal Law (BNS, BNSS, BSA, Constitution)",
    version="1.0.0"
)

# Configure CORS (Cross-Origin Resource Sharing) to allow requests from the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development; narrow this in production
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Allows all HTTP headers
)


@app.get("/")
def read_root():
    """
    Root endpoint welcome message.
    """
    return {
        "message": "Welcome to AI-Powered Criminal Law Assistant API",
        "documentation": "/docs"
    }


@app.get("/api/health")
def health_check():
    """
    Health check endpoint to verify that the backend API is up and running.
    """
    return {
        "status": "ok",
        "message": "AI Legal Assistant backend is running"
    }


# Future Modular Expansion Architecture:
# -------------------------------------------------------------
# 1. Document Processing: Parse & chunk legal PDFs (BNS, BNSS, BSA, Constitution)
# 2. RAG Pipeline: Generate embeddings & query Vector DB (e.g. Chroma / FAISS)
# 3. LLM Service: Interface with LLM (e.g. Gemini / OpenAI / Ollama)
# 4. Authentication: User accounts, token management, secure endpoints
# -------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
