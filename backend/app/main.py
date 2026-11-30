
from pathlib import Path
import socket
import time
import logging
import sys

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.routes.auth import router as auth_router
from app.routes.progress import router as progress_router
from app.routes.password_reset import router as password_reset_router
from app.routes.leaderboard import router as leaderboard_router
from app.routes.game_result import router as game_result_router

from app.database.connection import engine


# ==================================================
# 🎨 MINDORA COLOURFUL LOGGING CONFIGURATION
# ==================================================

class ColorFormatter(logging.Formatter):

    RESET = "\033[0m"

    COLORS = {
        "DEBUG": "\033[96m",       # Cyan
        "INFO": "\033[92m",        # Green
        "WARNING": "\033[93m",     # Yellow
        "ERROR": "\033[91m",       # Red
        "CRITICAL": "\033[1;31m",  # Bold Red
    }

    EMOJIS = {
        "DEBUG": "🔍",
        "INFO": "✅",
        "WARNING": "⚠️",
        "ERROR": "❌",
        "CRITICAL": "🚨",
    }

    def format(self, record):

        color = self.COLORS.get(record.levelname, "")
        emoji = self.EMOJIS.get(record.levelname, "📌")

        formatter = logging.Formatter(
            f"{color}{emoji} "
            f"[%(asctime)s] "
            f"[%(levelname)s] "
            f"%(message)s{self.RESET}",
            datefmt="%H:%M:%S"
        )

        return formatter.format(record)


logger = logging.getLogger("mindora")

logger.setLevel(logging.INFO)
logger.handlers.clear()

console_handler = logging.StreamHandler(sys.stdout)
console_handler.setFormatter(ColorFormatter())

logger.addHandler(console_handler)
logger.propagate = False


# ==================================================
# 🚀 FASTAPI APPLICATION
# ==================================================

app = FastAPI(
    title="Mindora API",
    description="Backend API for Mindora Banana Puzzle Game",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)


# ==================================================
# 🖼️ PROFILE IMAGE STORAGE
# ==================================================

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)


# ==================================================
# 📌 REGISTER ALL API ROUTES
# ==================================================

app.include_router(auth_router)
app.include_router(progress_router)
app.include_router(password_reset_router)
app.include_router(leaderboard_router)
app.include_router(game_result_router)


# ==================================================
# 🌐 CORS CONFIGURATION
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================================================
# 📥 GLOBAL API REQUEST & RESPONSE LOGGING
# ==================================================

@app.middleware("http")
async def log_all_api_requests(request: Request, call_next):

    start_time = time.perf_counter()

    method = request.method
    path = request.url.path

    # Ignore Swagger and Redoc documentation requests
    if (
        path.startswith("/docs")
        or path.startswith("/openapi.json")
        or path.startswith("/redoc")
    ):
        return await call_next(request)

    # Space before each API request
    print(flush=True)

    logger.info(
        f"📥 REQUEST  | {method:<7} | {path}"
    )

    try:

        response = await call_next(request)

        duration = round(
            (time.perf_counter() - start_time) * 1000, 2
        )

        status = response.status_code

        # Successful response
        if 200 <= status < 400:

            logger.info(
                f"📤 RESPONSE | {status} | {path} | {duration} ms"
            )

        # Client error
        elif 400 <= status < 500:

            logger.warning(
                f"⚠️ RESPONSE | {status} | {path} | {duration} ms"
            )

        # Server error
        else:

            logger.error(
                f"❌ RESPONSE | {status} | {path} | {duration} ms"
            )

        # Space after each API response
        print(flush=True)

        return response

    except Exception:

        logger.exception(
            f"💥 API FAILED | {method} | {path}"
        )

        print(flush=True)

        raise


# ==================================================
# 🚀 STARTUP INFORMATION
# ==================================================

@app.on_event("startup")
def show_api_urls():

    try:

        hostname = socket.gethostname()
        local_ip = socket.gethostbyname(hostname)

        logger.info("")
        logger.info("=" * 65)
        logger.info("       🚀 MINDORA BACKEND STARTED SUCCESSFULLY")
        logger.info("=" * 65)

        logger.info("")
        logger.info("📚 Swagger Docs (Laptop):")
        logger.info("   http://127.0.0.1:8000/docs")

        logger.info("")
        logger.info("📱 Mobile Docs (Same Wi-Fi):")
        logger.info(f"   http://{local_ip}:8000/docs")

        logger.info("")
        logger.info("🖼️  Profile Images:")
        logger.info(f"   http://{local_ip}:8000/uploads/")

        logger.info("")
        logger.info("❤️  Health Check:")
        logger.info("   http://127.0.0.1:8000/api/health")

        logger.info("")
        logger.info("📖 Redoc:")
        logger.info("   http://127.0.0.1:8000/redoc")

        logger.info("")
        logger.info("🗄️  PostgreSQL Database: Ready for requests")

        logger.info("")
        logger.info("=" * 65)
        logger.info("       🎮 MINDORA API SERVER IS READY")
        logger.info("=" * 65)
        logger.info("")

    except Exception:

        logger.exception(
            "❌ Could not display API URLs"
        )


# ==============================================
# 🏠 HOME ROUTE


@app.get("/", include_in_schema=False)
def home():

    logger.info("🏠 Home page requested")

    return RedirectResponse(url="/docs")


# ==================================================
# ❤️ HEALTH CHECK API
# ==================================================

@app.get("/api/health", tags=["Health"])
def health_check():

    logger.info(
        "❤️ Mindora health check successful"
    )

    return {
        "success": True,
        "message": "Mindora Python Backend is running!"
    }


# ==================================================
# 🗄️ DATABASE CONNECTION TEST
# ==================================================

@app.get("/api/database-test", tags=["Database"])
def database_test():

    try:

        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        logger.info(
            "🗄️ PostgreSQL database connected successfully"
        )

        return {
            "success": True,
            "message": "PostgreSQL database connected successfully!"
        }

    except Exception:

        logger.exception(
            "❌ PostgreSQL database connection failed"
        )

        return {
            "success": False,
            "message": "Database connection failed"
        }
