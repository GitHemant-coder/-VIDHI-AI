import sys
import os
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

import uvicorn
from app.main import app

if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    print(f"Starting VIDHI Legal Assistant API on http://{host}:{port}...")
    sys.stdout.flush()
    uvicorn.run(app, host=host, port=port, log_level="info")
