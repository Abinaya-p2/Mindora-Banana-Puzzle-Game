
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File,
    Form,
)
from sqlalchemy.orm import Session
from pydantic import EmailStr

from app.database.connection import get_db
from app.models.user import User
from app.schemas.user import UserResponse, LoginRequest, TokenResponse
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
)
from app.routes.dependencies import get_current_user


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)

# Image upload directory
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"

# Allowed image formats
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


# =========================
# REGISTER API
# =========================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
async def register_user(
    username: str = Form(..., min_length=3, max_length=100),
    email: EmailStr = Form(...),
    password: str = Form(..., min_length=8),
    profile_image: UploadFile | None = File(None),
    db: Session = Depends(get_db)
):
    clean_username = username.strip()
    clean_email = str(email).lower().strip()

    existing_username = db.query(User).filter(
        User.username == clean_username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    existing_email = db.query(User).filter(
        User.email == clean_email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    saved_image_path = None
    image_url = None

    # Save profile image if provided
    if profile_image and profile_image.filename:
        extension = ALLOWED_IMAGE_TYPES.get(
            profile_image.content_type
        )

        if not extension:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, PNG and WEBP images are allowed."
            )

        image_data = await profile_image.read(
            MAX_IMAGE_SIZE + 1
        )

        if len(image_data) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="Profile image must be smaller than 5 MB."
            )

        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        filename = f"{uuid4().hex}{extension}"
        saved_image_path = UPLOAD_DIR / filename
        image_url = f"/uploads/{filename}"

        try:
            saved_image_path.write_bytes(image_data)
        except OSError:
            raise HTTPException(
                status_code=500,
                detail="Unable to save profile image."
            )

    new_user = User(
        username=clean_username,
        email=clean_email,
        password_hash=hash_password(password),
        profile_image=image_url
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            saved_image_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Unable to register user."
        )

    return new_user


# =========================
# LOGIN API WITH JWT
# =========================

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK
)
def login_user(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    clean_email = str(login_data.email).lower().strip()

    user = db.query(User).filter(
        User.email == clean_email
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    password_valid = verify_password(
        login_data.password,
        user.password_hash
    )

    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(user.user_id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


# =========================
# PROTECTED USER PROFILE API
# =========================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user
