"""Passwords, sessions and the signed keys sent by email."""

from __future__ import annotations

import datetime
import hashlib
import hmac
import re
import secrets
from difflib import SequenceMatcher

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError
from argon2.exceptions import VerificationError
from itsdangerous import BadSignature
from itsdangerous import URLSafeTimedSerializer
from sqlalchemy import delete
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models import User
from app.models import UserSession
from app.models import utcnow

_hasher = PasswordHasher()
# Hashes made by Django's Argon2PasswordHasher: "argon2" + the standard encoding
_DJANGO_ARGON2_PREFIX = "argon2$"

# Passwords
# ------------------------------------------------------------------------------

MIN_PASSWORD_LENGTH = 8
COMMON_PASSWORDS = {
    "password",
    "password1",
    "password123",
    "12345678",
    "123456789",
    "1234567890",
    "qwerty123",
    "qwertyuiop",
    "iloveyou",
    "11111111",
    "abc12345",
    "letmein1",
    "football",
    "baseball",
    "sunshine",
    "princess",
    "welcome1",
    "admin123",
}


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, encoded: str) -> bool:
    if not encoded or encoded.startswith("!"):
        return False
    if encoded.startswith(_DJANGO_ARGON2_PREFIX):
        encoded = encoded.removeprefix("argon2")
    try:
        return _hasher.verify(encoded, password)
    except VerificationError, InvalidHashError:
        return False


def needs_rehash(encoded: str) -> bool:
    if encoded.startswith(_DJANGO_ARGON2_PREFIX):
        return True
    try:
        return _hasher.check_needs_rehash(encoded)
    except InvalidHashError:
        return True


def password_errors(password: str, user_attributes: list[str] | None = None) -> list[str]:
    """The checks of Django's default password validators."""
    errors = []
    if len(password) < MIN_PASSWORD_LENGTH:
        errors.append(
            f"This password is too short. It must contain at least "
            f"{MIN_PASSWORD_LENGTH} characters.",
        )
    if password.lower() in COMMON_PASSWORDS:
        errors.append("This password is too common.")
    if password.isdigit():
        errors.append("This password is entirely numeric.")
    if _too_similar(password, user_attributes or []):
        errors.append("The password is too similar to your personal information.")
    return errors


# Django's UserAttributeSimilarityValidator: the whole password compared with
# the attribute and its parts ("ann.lee@example.com" -> "ann", "lee", ...)
MAX_SIMILARITY = 0.7


def _too_similar(password: str, attributes: list[str]) -> bool:
    lowered = password.lower()
    for attribute in attributes:
        if not attribute:
            continue
        parts = [attribute.lower(), *re.split(r"\W+", attribute.lower())]
        for part in parts:
            if not part:
                continue
            matcher = SequenceMatcher(a=lowered, b=part)
            if matcher.quick_ratio() >= MAX_SIMILARITY and matcher.ratio() >= MAX_SIMILARITY:
                return True
    return False


# Sessions
# ------------------------------------------------------------------------------


def _key_hash(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


def create_session(db: Session, user: User) -> str:
    """Store a new session for the user; return the key for the cookie."""
    key = secrets.token_urlsafe(32)
    now = utcnow()
    db.add(
        UserSession(
            key_hash=_key_hash(key),
            user_id=user.id,
            created_at=now,
            expires_at=now + datetime.timedelta(seconds=settings.session_max_age_seconds),
        ),
    )
    user.last_login = now
    # Expired sessions of anyone: cheap housekeeping on every sign in
    db.execute(delete(UserSession).where(UserSession.expires_at < now))
    return key


def user_for_session(db: Session, key: str | None) -> User | None:
    if not key:
        return None
    session = db.scalar(
        select(UserSession).where(
            UserSession.key_hash == _key_hash(key),
            UserSession.expires_at > utcnow(),
        ),
    )
    if session is None or not session.user.is_active:
        return None
    return session.user


def delete_session(db: Session, key: str | None) -> None:
    if key:
        db.execute(delete(UserSession).where(UserSession.key_hash == _key_hash(key)))


def delete_other_sessions(db: Session, user: User, keep_key: str | None) -> None:
    query = delete(UserSession).where(UserSession.user_id == user.id)
    if keep_key:
        query = query.where(UserSession.key_hash != _key_hash(keep_key))
    db.execute(query)


# CSRF
# ------------------------------------------------------------------------------


def new_csrf_token() -> str:
    return secrets.token_urlsafe(32)


def csrf_tokens_match(cookie: str | None, header: str | None) -> bool:
    return bool(cookie) and bool(header) and hmac.compare_digest(cookie, header)


# Keys sent by email
# ------------------------------------------------------------------------------

_serializer = URLSafeTimedSerializer(settings.secret_key)
EMAIL_VERIFICATION_SALT = "email-verification"
PASSWORD_RESET_SALT = "password-reset"
PENDING_LOGIN_SALT = "pending-login"


def _password_fingerprint(user: User) -> str:
    # A reset key stops working once the password has changed: it is single use
    return hashlib.sha256(f"{user.password}|{user.last_login}".encode()).hexdigest()[:16]


def make_email_verification_key(user: User) -> str:
    return _serializer.dumps({"user": user.id, "email": user.email}, salt=EMAIL_VERIFICATION_SALT)


def read_email_verification_key(key: str) -> dict | None:
    try:
        return _serializer.loads(
            key,
            salt=EMAIL_VERIFICATION_SALT,
            max_age=settings.email_verification_max_age_seconds,
        )
    except BadSignature:
        return None


def make_password_reset_key(user: User) -> str:
    return _serializer.dumps(
        {"user": user.id, "fp": _password_fingerprint(user)},
        salt=PASSWORD_RESET_SALT,
    )


def user_for_password_reset_key(db: Session, key: str) -> User | None:
    try:
        data = _serializer.loads(
            key,
            salt=PASSWORD_RESET_SALT,
            max_age=settings.password_reset_max_age_seconds,
        )
    except BadSignature:
        return None
    user = db.get(User, data.get("user"))
    if user is None or not user.is_active:
        return None
    if not hmac.compare_digest(_password_fingerprint(user), str(data.get("fp", ""))):
        return None
    return user


def make_pending_login(user: User) -> str:
    """Cookie value: this browser signed up / tried to sign in as an unverified user."""
    return _serializer.dumps(user.id, salt=PENDING_LOGIN_SALT)


def read_pending_login(value: str | None) -> int | None:
    if not value:
        return None
    try:
        return _serializer.loads(
            value,
            salt=PENDING_LOGIN_SALT,
            max_age=settings.email_verification_max_age_seconds,
        )
    except BadSignature:
        return None
