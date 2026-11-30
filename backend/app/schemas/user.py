
from pydantic import BaseModel, EmailStr, Field


# ==========================================
# REGISTRATION SCHEMA
# ==========================================

class UserCreate(BaseModel):

    username: str = Field(
        min_length=3,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8
    )


# ==========================================
# UPDATE PROFILE SCHEMA
# ==========================================

class UpdateProfileRequest(BaseModel):

    username: str = Field(
        min_length=3,
        max_length=100
    )

    email: EmailStr


# ==========================================
# USER RESPONSE SCHEMA
# ==========================================

class UserResponse(BaseModel):

    user_id: int
    username: str
    email: EmailStr

    profile_image: str | None = None

    model_config = {
        "from_attributes": True
    }


# ==========================================
# LOGIN SCHEMA
# ==========================================

class LoginRequest(BaseModel):

    email: EmailStr

    password: str = Field(
        min_length=8
    )


# ==========================================
# JWT TOKEN RESPONSE SCHEMA
# ==========================================

class TokenResponse(BaseModel):

    access_token: str
    token_type: str

    user: UserResponse
