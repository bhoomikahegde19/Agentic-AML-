"""
Dashboard Server Launcher.
Launches the FastAPI backend and integrated single-page application on http://127.0.0.1:8000.
"""

from pathlib import Path
import sys
import uvicorn

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

if __name__ == "__main__":
    print("=" * 60)
    print("  AGENTIC AML: Multi-Agent Intelligence Engine")
    print("  Multi-Agent Intelligence for Money Laundering Investigation")
    print("  Server launching on: http://127.0.0.1:8000")
    print("  API Documentation:   http://127.0.0.1:8000/docs")
    print("=" * 60)
    uvicorn.run(
        "dashboard.backend.main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,
        log_level="info",
    )

