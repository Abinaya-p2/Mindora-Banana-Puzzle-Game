
import smtplib
from email.message import EmailMessage

from app.config.settings import settings


def send_otp_email(receiver_email: str, otp: str) -> bool:
    """
    Send password reset OTP through Gmail SMTP.
    """

    message = EmailMessage()

    message["Subject"] = "Mindora - Password Reset OTP"
    message["From"] = settings.SMTP_FROM_EMAIL
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

We received a request to reset your Mindora account password.

Your OTP is: {otp}

This OTP is valid for 5 minutes.

Do not share this OTP with anyone.

If you did not request a password reset, please ignore this email.

Regards,
Mindora Team
"""
    )

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT
        ) as server:

            server.starttls()

            server.login(
                settings.SMTP_USER,
                settings.SMTP_PASSWORD
            )

            server.send_message(message)

        return True

    except (smtplib.SMTPException, OSError):
        return False
