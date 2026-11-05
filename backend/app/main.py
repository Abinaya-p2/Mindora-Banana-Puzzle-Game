
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from sqlalchemy import text

from app.routes.auth import router as auth_router
from app.routes.progress import router as progress_router
from app.routes.password_reset import router as password_reset_router

from app.database.connection import engine


app = FastAPI(
    title="Mindora API",
    description="Backend API for Mindora Banana Puzzle Game",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)


# Register Authentication Routes
app.include_router(auth_router)

# Register Game Progress Routes
app.include_router(progress_router)

# Register Password Reset OTP Routes
app.include_router(password_reset_router)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse(url="/docs")


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "success": True,
        "message": "Mindora Python Backend is running!"
    }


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
