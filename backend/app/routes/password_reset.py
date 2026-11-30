import logging
from datetime import datetime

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


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/auth",
    tags=["Password Reset"]
)


# =====================================
# REQUEST SCHEMAS
# =====================================

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")
    new_password: str = Field(min_length=8)


# =====================================
# HELPER
# =====================================

def clean_email(email: EmailStr) -> str:
    return str(email).strip().lower()


def get_latest_active_otp(
    db: Session,
    user_id: int,
    lock: bool = False
):
    query = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user_id,
        PasswordResetOTP.is_used.is_(False)
    ).order_by(
        PasswordResetOTP.created_at.desc()
    )

    if lock:
        query = query.with_for_update()

    return query.first()


# =====================================
# 1. FORGOT PASSWORD - SEND OTP
# =====================================

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    email = clean_email(request.email)

    generic_message = (
        "If the account exists, an OTP will be sent to the registered email."
    )

    try:
        user = db.query(User).filter(
            User.email == email
        ).first()

        # Do not reveal whether an account exists
        if not user:
            return {"message": generic_message}

        # Invalidate previous unused OTPs
        db.query(PasswordResetOTP).filter(
            PasswordResetOTP.user_id == user.user_id,
            PasswordResetOTP.is_used.is_(False)
        ).update(
            {"is_used": True},
            synchronize_session=False
        )

        # Generate secure OTP
        otp = generate_otp()

        # Store only hashed OTP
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
        db.refresh(otp_record)

        # Send OTP to THIS user's registered email
        email_sent = send_otp_email(
            receiver_email=user.email,
            otp=otp
        )

        if not email_sent:
            otp_record.is_used = True
            db.commit()

            logger.error(
                "OTP email sending failed for user_id=%s",
                user.user_id
            )

            raise HTTPException(
                status_code=500,
                detail="Unable to send OTP email. Please try again."
            )

        logger.info(
            "Password reset OTP email sent for user_id=%s",
            user.user_id
        )

        return {"message": generic_message}

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        logger.exception("Forgot password request failed")

        raise HTTPException(
            status_code=500,
            detail="Password reset request failed. Please try again."
        )


# =====================================
# 2. VERIFY OTP
# =====================================

@router.post("/verify-otp")
def verify_password_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):
    email = clean_email(request.email)

    try:
        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP."
            )

        otp_record = get_latest_active_otp(
            db=db,
            user_id=user.user_id,
            lock=True
        )

        if not otp_record:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP."
            )

        # Check whether OTP has expired
        if otp_record.expires_at <= datetime.utcnow():
            otp_record.is_used = True
            db.commit()

            raise HTTPException(
                status_code=400,
                detail="OTP has expired. Please request a new OTP."
            )

        # Maximum 5 attempts
        if otp_record.attempts >= 5:
            otp_record.is_used = True
            db.commit()

            raise HTTPException(
                status_code=400,
                detail="Maximum OTP attempts exceeded. Request a new OTP."
            )

        # Count this attempt
        otp_record.attempts += 1

        # Verify submitted OTP against stored hash
        if not verify_otp(
            request.otp,
            otp_record.otp_hash
        ):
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

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        logger.exception("OTP verification failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to verify OTP. Please try again."
        )


# =====================================
# 3. RESET PASSWORD
# =====================================

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    email = clean_email(request.email)

    try:
        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:
            raise HTTPException(
                status_code=400,
                detail="Invalid password reset request."
            )

        # Lock the OTP row during password reset
        otp_record = db.query(PasswordResetOTP).filter(
            PasswordResetOTP.user_id == user.user_id,
            PasswordResetOTP.is_verified.is_(True),
            PasswordResetOTP.is_used.is_(False)
        ).order_by(
            PasswordResetOTP.created_at.desc()
        ).with_for_update().first()

        if not otp_record:
            raise HTTPException(
                status_code=400,
                detail="Please verify your OTP first."
            )

        # Check expiry again
        if otp_record.expires_at <= datetime.utcnow():
            otp_record.is_used = True
            db.commit()

            raise HTTPException(
                status_code=400,
                detail="OTP has expired. Please request a new OTP."
            )

        # Verify the same OTP again
        if not verify_otp(
            request.otp,
            otp_record.otp_hash
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid OTP."
            )

        # Update password and consume OTP in one transaction
        user.password_hash = hash_password(
            request.new_password
        )

        otp_record.is_used = True

        db.commit()

        logger.info(
            "Password reset completed for user_id=%s",
            user.user_id
        )

        return {
            "message": "Password reset successfully. Please login with your new password."
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        logger.exception("Password reset failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to reset password. Please try again."
        )