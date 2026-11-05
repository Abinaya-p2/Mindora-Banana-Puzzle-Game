
from datetime import datetime, timedelta
import secrets

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.models.password_reset import PasswordResetOTP
from app.services.otp_service import (
    generate_otp,
    hash_otp,
    verify_otp,
    get_otp_expiry,
)
from app.services.email_service import send_otp_email
from app.services.auth_service import hash_password


router = APIRouter(
    prefix="/api/auth",
    tags=["Password Reset"]
)


# Request schemas

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8)


# 1. Forgot Password - Send OTP

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == request.email
    ).first()

    # Generic response prevents email enumeration
    generic_message = (
        "If the account exists, an OTP will be sent to the email."
    )

    if not user:
        return {"message": generic_message}

    # Invalidate previous unused OTPs
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.user_id,
        PasswordResetOTP.is_used == False
    ).update(
        {"is_used": True},
        synchronize_session=False
    )

    otp = generate_otp()

    otp_record = PasswordResetOTP(
        user_id=user.user_id,
        otp_hash=hash_otp(otp),
        expires_at=get_otp_expiry(),
        attempts=0,
        is_verified=False,
        is_used=False
    )

    db.add(otp_record)
    db.commit()

    email_sent = send_otp_email(user.email, otp)

    if not email_sent:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=500,
            detail="Unable to send OTP email. Please try again."
        )

    return {"message": generic_message}


# 2. Verify OTP

@router.post("/verify-otp")
def verify_password_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP."
        )

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.user_id,
        PasswordResetOTP.is_used == False
    ).order_by(
        PasswordResetOTP.created_at.desc()
    ).first()

    if not otp_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP."
        )

    if otp_record.expires_at < datetime.utcnow():
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="OTP has expired."
        )

    if otp_record.attempts >= 5:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="Maximum OTP attempts exceeded."
        )

    otp_record.attempts += 1

    if not verify_otp(request.otp, otp_record.otp_hash):
        if otp_record.attempts >= 5:
            otp_record.is_used = True

        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    otp_record.is_verified = True
    db.commit()

    return {
        "message": "OTP verified successfully. You can reset your password."
    }


# 3. Reset Password

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid password reset request."
        )

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.user_id,
        PasswordResetOTP.is_verified == True,
        PasswordResetOTP.is_used == False
    ).order_by(
        PasswordResetOTP.created_at.desc()
    ).first()

    if not otp_record:
        raise HTTPException(
            status_code=400,
            detail="Please verify your OTP first."
        )

    if otp_record.expires_at < datetime.utcnow():
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="OTP has expired."
        )

    if not verify_otp(request.otp, otp_record.otp_hash):
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    # Update password
    user.password_hash = hash_password(request.new_password)

    # OTP can only be used once
    otp_record.is_used = True

    db.commit()

    return {
        "message": "Password reset successfully. Please login with your new password."
    }
