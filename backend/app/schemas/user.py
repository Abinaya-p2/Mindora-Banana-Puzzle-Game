
from pydantic import BaseModel, EmailStr, Field


# Registration Schema
class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)


# User Response Schema
class UserResponse(BaseModel):
    user_id: int
    username: str
    email: EmailStr

    model_config = {
        "from_attributes": True
    }


# Login Schema
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


# JWT Token Response Schema
class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
