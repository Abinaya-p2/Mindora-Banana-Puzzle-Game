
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
from pydantic import BaseModel, EmailStr, Field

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


# =========================
# PROFILE UPDATE REQUEST
# =========================

class UpdateProfileRequest(BaseModel):
    username: str = Field(
        ...,
        min_length=3,
        max_length=100
    )
    email: EmailStr


# =========================
# IMAGE UPLOAD SETTINGS
# =========================

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"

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
# GET CURRENT USER PROFILE
# =========================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# =========================
# UPDATE CURRENT USER PROFILE
# =========================

@router.patch(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
def update_my_profile(
    profile_data: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    clean_username = profile_data.username.strip()
    clean_email = str(profile_data.email).lower().strip()

    if len(clean_username) < 3:
        raise HTTPException(
            status_code=400,
            detail="Username must contain at least 3 characters."
        )

    # Check whether another user already uses this username
    existing_username = db.query(User).filter(
        User.username == clean_username,
        User.user_id != current_user.user_id
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=400,
            detail="Username already exists."
        )

    # Check whether another user already uses this email
    existing_email = db.query(User).filter(
        User.email == clean_email,
        User.user_id != current_user.user_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already exists."
        )

    try:
        current_user.username = clean_username
        current_user.email = clean_email

        db.commit()
        db.refresh(current_user)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update profile."
        )

    return current_user
