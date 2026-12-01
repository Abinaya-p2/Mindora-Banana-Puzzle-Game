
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


# ==========================================
# PROFILE UPDATE REQUEST
# ==========================================

class UpdateProfileRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    email: EmailStr


# ==========================================
# IMAGE UPLOAD SETTINGS
# ==========================================

# auth.py location: backend/app/routes/auth.py
# Shared upload folder: backend/uploads

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


# ==========================================
# HELPER: SAVE PROFILE IMAGE
# ==========================================

async def save_profile_image(
    profile_image: UploadFile
) -> tuple[str, Path]:

    extension = ALLOWED_IMAGE_TYPES.get(
        profile_image.content_type
    )

    if not extension:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    image_data = await profile_image.read(
        MAX_IMAGE_SIZE + 1
    )

    if not image_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty."
        )

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile image must be smaller than 5 MB."
        )

    UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = f"{uuid4().hex}{extension}"
    image_path = UPLOAD_DIR / filename

    try:
        image_path.write_bytes(image_data)
    except OSError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to save profile image."
        )

    return f"/uploads/{filename}", image_path


# ==========================================
# REGISTER API
# ==========================================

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
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists."
        )

    existing_email = db.query(User).filter(
        User.email == clean_email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists."
        )

    image_url = None
    saved_image_path = None

    if profile_image and profile_image.filename:
        image_url, saved_image_path = await save_profile_image(
            profile_image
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
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register user."
        )

    return new_user


# ==========================================
# LOGIN API
# ==========================================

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
            detail="Invalid email or password."
        )

    password_valid = verify_password(
        login_data.password,
        user.password_hash
    )

    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    access_token = create_access_token(
        data={"sub": str(user.user_id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


# ==========================================
# GET CURRENT USER PROFILE
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# ==========================================
# UPDATE CURRENT USER PROFILE
# ==========================================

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

    existing_username = db.query(User).filter(
        User.username == clean_username,
        User.user_id != current_user.user_id
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists."
        )

    existing_email = db.query(User).filter(
        User.email == clean_email,
        User.user_id != current_user.user_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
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
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update profile."
        )

    return current_user


# ==========================================
# UPLOAD PROFILE IMAGE
# ==========================================

@router.post(
    "/me/profile-image",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
async def upload_profile_image(
    profile_image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image_url, saved_image_path = await save_profile_image(
        profile_image
    )

    old_image_url = current_user.profile_image

    try:
        current_user.profile_image = image_url

        db.commit()
        db.refresh(current_user)

    except Exception:
        db.rollback()

        if saved_image_path.exists():
            saved_image_path.unlink()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update profile image."
        )

    # Delete previous image only after successful database update
    if old_image_url and old_image_url.startswith("/uploads/"):
        old_filename = old_image_url.rsplit("/", 1)[-1]
        old_image_path = UPLOAD_DIR / old_filename

        # Prevent deleting files outside the upload directory
        if old_image_path.parent == UPLOAD_DIR and old_image_path.is_file():
            try:
                old_image_path.unlink()
            except OSError:
                pass

    return current_user
