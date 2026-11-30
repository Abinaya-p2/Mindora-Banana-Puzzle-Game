
import secrets
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext


# Password and OTP hashing
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


def generate_otp() -> str:
    """
    Generate a secure 6-digit OTP.
    """
    return f"{secrets.randbelow(900000) + 100000}"


def hash_otp(otp: str) -> str:
    """
    Hash OTP before storing it in the database.
    """
    return pwd_context.hash(otp)


def verify_otp(plain_otp: str, hashed_otp: str) -> bool:
    """
    Verify submitted OTP against stored hash.
    """
    return pwd_context.verify(plain_otp, hashed_otp)


def get_otp_expiry() -> datetime:
    """
    Set OTP expiry to 5 minutes.
    """
    return datetime.now(timezone.utc).replace(
        tzinfo=None
    ) + timedelta(minutes=5)
