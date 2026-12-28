"""Signing up, checking credentials, confirming the email and changing passwords."""

from __future__ import annotations

from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import emails
from app.db import after_commit
from app.models import User

from .inputs import SignupInput
from .responses import auth_error
from .responses import invalid_input
from .security import delete_other_sessions
from .security import hash_password
from .security import make_email_verification_key
from .security import make_password_reset_key
from .security import needs_rehash
from .security import password_errors
from .security import read_email_verification_key
from .security import user_for_password_reset_key
from .security import verify_password

NAME_MAX_LENGTH = 150


def _find_user(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.strip().lower()))


def check_credentials(db: Session, email: str, password: str) -> User:
    """Return the user; an outdated password hash is upgraded (does not commit)."""
    user = _find_user(db, email)
    if user is None or not user.is_active or not verify_password(password, user.password):
        raise auth_error(
            "The email address and/or password you specified are not correct.",
            "email_password_mismatch",
            param="password",
        )
    if needs_rehash(user.password):
        user.password = hash_password(password)
    return user


def sign_up(db: Session, signup: SignupInput) -> User:
    email = signup.email.strip().lower()
    if _find_user(db, email) is not None:
        raise auth_error(
            "A user is already registered with this email address.",
            "email_taken",
            param="email",
        )
    _check_new_password(signup.password, [email, signup.first_name, signup.last_name])

    user = User(
        email=email,
        password=hash_password(signup.password),
        first_name=signup.first_name.strip()[:NAME_MAX_LENGTH],
        last_name=signup.last_name.strip()[:NAME_MAX_LENGTH],
    )
    db.add(user)
    db.flush()
    queue_verification_email(db, user)
    db.commit()
    return user


def queue_verification_email(db: Session, user: User) -> None:
    key = make_email_verification_key(user)
    after_commit(db, lambda: emails.send_verification_email(user.email, key))


def verify_email(db: Session, key: str) -> User:
    payload = read_email_verification_key(key)
    user = db.get(User, payload["user"]) if payload else None
    if user is None or user.email != payload.get("email"):
        raise auth_error("Invalid or expired key.", "invalid", param="key")
    user.email_verified = True
    db.commit()
    return user


def request_password_reset(db: Session, email: str) -> None:
    user = _find_user(db, email)
    if user is not None and user.is_active:
        key = make_password_reset_key(user)
        after_commit(db, lambda: emails.send_password_reset_email(user.email, key))
    else:
        after_commit(db, lambda: emails.send_unknown_account_email(email))
    db.commit()


def reset_password(db: Session, key: str, password: str) -> None:
    user = user_for_password_reset_key(db, key)
    if user is None:
        raise auth_error(
            "The password reset token was invalid.",
            "invalid_password_reset",
            param="key",
        )
    _check_new_password(password, [user.email, user.first_name, user.last_name])
    user.password = hash_password(password)
    # Whoever could open the email can read the inbox: the address is confirmed
    user.email_verified = True
    delete_other_sessions(db, user, keep_key=None)
    db.commit()


def change_password(
    db: Session,
    user: User,
    current_password: str,
    new_password: str,
    session_key: str | None,
) -> None:
    """Other browsers are signed out; the one with session_key stays signed in."""
    if user.has_usable_password and not verify_password(current_password, user.password):
        raise auth_error(
            "Please type your current password.",
            "enter_current_password",
            param="current_password",
        )
    _check_new_password(
        new_password,
        [user.email, user.first_name, user.last_name],
        param="new_password",
    )
    user.password = hash_password(new_password)
    delete_other_sessions(db, user, keep_key=session_key)
    db.commit()


def _check_new_password(
    password: str,
    personal_information: list[str],
    param: str = "password",
) -> None:
    if errors := password_errors(password, personal_information):
        raise invalid_input([(error, param) for error in errors])
