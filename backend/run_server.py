import sys
import os
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

import uvicorn
from app.main import app

if __name__ == "__main__":
    print("Starting VIDHI Legal Assistant API on http://127.0.0.1:8000...")
    sys.stdout.flush()
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")
