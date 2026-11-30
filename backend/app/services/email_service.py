
import smtplib
import ssl
from email.message import EmailMessage

from app.config.settings import settings


def send_otp_email(receiver_email: str, otp: str) -> bool:
    """
    Send password reset OTP through Gmail SMTP.
    Returns True if email is sent successfully, otherwise False.
    """

    message = EmailMessage()

    message["Subject"] = "Mindora - Password Reset OTP"
    message["From"] = settings.SMTP_FROM_EMAIL
    message["To"] = receiver_email

    message.set_content(
        f"""Hello,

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
        # Create secure SSL context
        context = ssl.create_default_context()

        # Connect to Gmail SMTP
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=30
        ) as server:

            server.ehlo()

            # Start TLS encryption
            server.starttls(context=context)
            server.ehlo()

            # Login to Gmail
            server.login(
                settings.SMTP_USER,
                settings.SMTP_PASSWORD
            )

            # Send email
            server.send_message(message)

        print(f"OTP email sent successfully to: {receiver_email}")
        return True

    except smtplib.SMTPAuthenticationError as e:
        print(f"Gmail Authentication Failed: {e}")
        return False

    except smtplib.SMTPConnectError as e:
        print(f"Gmail SMTP Connection Failed: {e}")
        return False

    except smtplib.SMTPRecipientsRefused as e:
        print(f"Recipient Email Rejected: {e}")
        return False

    except smtplib.SMTPException as e:
        print(f"SMTP Error: {type(e).__name__}: {e}")
        return False

    except (OSError, ssl.SSLError) as e:
        print(f"Email Connection Error: {type(e).__name__}: {e}")
        return False

    except Exception as e:
        print(f"Unexpected Email Error: {type(e).__name__}: {e}")
        return False
