
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.connection import Base


class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    otp_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    otp_hash = Column(String(255), nullable=False)

    expires_at = Column(DateTime, nullable=False)

    is_verified = Column(Boolean, default=False, nullable=False)

    attempts = Column(Integer, default=0, nullable=False)

    is_used = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
