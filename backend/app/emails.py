"""Account emails (verification, password reset), sent from a Celery task."""

from __future__ import annotations

import logging
import smtplib
from email.message import EmailMessage

from .celery_app import celery
from .config import settings

logger = logging.getLogger(__name__)


@celery.task(autoretry_for=(OSError, smtplib.SMTPException), retry_backoff=True, max_retries=5)
def send_email(to: str, subject: str, body: str) -> None:
    if not settings.email_enabled:
        logger.info("Email to %s: %s\n%s", to, subject, body)
        return
    message = EmailMessage()
    message["From"] = settings.default_from_email
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(
        settings.email_host,
        settings.email_port,
        timeout=settings.email_timeout,
    ) as smtp:
        if settings.email_use_tls:
            smtp.starttls()
        if settings.email_host_user:
            smtp.login(settings.email_host_user, settings.email_host_password)
        smtp.send_message(message)


def send_verification_email(email: str, key: str) -> None:
    link = f"{settings.frontend_url}/account/verify-email/{key}"
    send_email.delay(
        email,
        f"[{settings.project_name}] Please confirm your email address",
        "Hello!\n\n"
        f"You're receiving this email because you signed up at {settings.project_name}.\n\n"
        f"To confirm this is correct, go to {link}\n\n"
        f"Thank you for using {settings.project_name}!",
    )


def send_password_reset_email(email: str, key: str) -> None:
    link = f"{settings.frontend_url}/account/password/reset/key/{key}"
    send_email.delay(
        email,
        f"[{settings.project_name}] Password reset",
        "Hello!\n\n"
        "You're receiving this email because you or someone else has requested "
        "a password reset for your account.\n"
        "It can be safely ignored if you did not request a password reset. "
        f"Click the link below to reset your password.\n\n{link}\n\n"
        f"Thank you for using {settings.project_name}!",
    )


def send_unknown_account_email(email: str) -> None:
    send_email.delay(
        email,
        f"[{settings.project_name}] Password reset",
        "Hello!\n\n"
        "You're receiving this email because you or someone else has requested a password "
        "reset for your account. However, we do not have any record of a user with email "
        f"{email} in our database.\n\n"
        "This mail can be safely ignored if you did not request a password reset.\n\n"
        f"If it was you, you can sign up for an account using the link below.\n\n"
        f"{settings.frontend_url}/signup",
    )
