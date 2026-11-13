
from pathlib import Path
import socket

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.routes.auth import router as auth_router
from app.routes.progress import router as progress_router
from app.routes.password_reset import router as password_reset_router
from app.routes.leaderboard import router as leaderboard_router

from app.database.connection import engine


app = FastAPI(
    title="Mindora API",
    description="Backend API for Mindora Banana Puzzle Game",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)


# =========================
# PROFILE IMAGE STORAGE
# =========================

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)


# =========================
# REGISTER ROUTES
# =========================

app.include_router(auth_router)
app.include_router(progress_router)
app.include_router(password_reset_router)
app.include_router(leaderboard_router)


# =========================
# CORS CONFIGURATION
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# STARTUP INFORMATION
# =========================

@app.on_event("startup")
def show_api_urls():

    try:
        hostname = socket.gethostname()
        local_ip = socket.gethostbyname(hostname)

        print("\n" + "=" * 55)
        print("       MINDORA BACKEND STARTED SUCCESSFULLY")
        print("=" * 55)

        print("\nSwagger Docs (Laptop):")
        print("http://127.0.0.1:8000/docs")

        print("\nMobile Docs (Same Wi-Fi):")
        print(f"http://{local_ip}:8000/docs")

        print("\nProfile Images:")
        print(f"http://{local_ip}:8000/uploads/")

        print("\nHealth Check:")
        print("http://127.0.0.1:8000/api/health")

        print("\nRedoc:")
        print("http://127.0.0.1:8000/redoc")

        print("\n" + "=" * 55 + "\n")

    except Exception as error:
        print("Could not display API URLs:", error)


# =========================
# HOME ROUTE
# =========================

@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse(url="/docs")


# =========================
# HEALTH CHECK API
# =========================

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "success": True,
        "message": "Mindora Python Backend is running!"
    }


# =========================
# DATABASE CONNECTION TEST
# =========================

@app.get("/api/database-test", tags=["Database"])
def database_test():

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "success": True,
            "message": "PostgreSQL database connected successfully!"
        }

    except Exception as error:
        return {
            "success": False,
            "message": str(error)
        }
