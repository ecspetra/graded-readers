"""Sign up, sign in, email verification and passwords: /api/auth/...

Responses keep the shape of django-allauth's headless API, which the frontend
was written for:

    {"status": 200, "data": {"user": {...}}, "meta": {"is_authenticated": true}}
    {"status": 401, "data": {"flows": [{"id": "verify_email", "is_pending": true}]},
     "meta": {"is_authenticated": false}}
    {"status": 400, "errors": [{"message": "...", "code": "...", "param": "email"}]}
"""

from __future__ import annotations

from typing import Annotated
from typing import Any

from fastapi import APIRouter
from fastapi import Body
from fastapi import Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from pydantic import EmailStr
from pydantic import ValidationError
from sqlalchemy import func
from sqlalchemy import select

from app import emails
from app.config import settings
from app.db import after_commit
from app.models import User

from .deps import DB
from .deps import OptionalUser
from .security import create_session
from .security import delete_other_sessions
from .security import delete_session
from .security import hash_password
from .security import make_email_verification_key
from .security import make_password_reset_key
from .security import make_pending_login
from .security import needs_rehash
from .security import password_errors
from .security import read_email_verification_key
from .security import read_pending_login
from .security import user_for_password_reset_key
from .security import verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])

PENDING_LOGIN_COOKIE = "pending_login"


# Responses
# ------------------------------------------------------------------------------


def _user_data(user: User) -> dict[str, Any]:
    return {
        "id": user.id,
        "display": user.full_name or user.email,
        "email": user.email,
        "has_usable_password": user.has_usable_password,
    }


def _authenticated(user: User) -> JSONResponse:
    return JSONResponse(
        {"status": 200, "data": {"user": _user_data(user)}, "meta": {"is_authenticated": True}},
    )


def _unauthenticated(flows: list[dict[str, Any]] | None = None) -> JSONResponse:
    flows = flows or [{"id": "login"}, {"id": "signup"}, {"id": "password_reset_by_code"}]
    return JSONResponse(
        {"status": 401, "data": {"flows": flows}, "meta": {"is_authenticated": False}},
        status_code=401,
    )


def _verification_pending(user: User) -> JSONResponse:
    response = _unauthenticated(
        [{"id": "login"}, {"id": "signup"}, {"id": "verify_email", "is_pending": True}],
    )
    response.set_cookie(
        PENDING_LOGIN_COOKIE,
        make_pending_login(user),
        max_age=settings.email_verification_max_age_seconds,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )
    return response


def _errors(*errors: tuple[str, str, str | None], status: int = 400) -> JSONResponse:
    return JSONResponse(
        {
            "status": status,
            "errors": [
                {"message": message, "code": code, **({"param": param} if param else {})}
                for message, code, param in errors
            ],
        },
        status_code=status,
    )


def _invalid_input(error: ValidationError) -> JSONResponse:
    found = []
    for item in error.errors():
        param = str(item["loc"][0]) if item.get("loc") else None
        if item["type"] == "missing":
            message = "This field is required."
        elif param == "email":
            message = "Enter a valid email address."
        else:
            message = item["msg"]
        found.append((message, "invalid", param))
    return _errors(*found)


def _sign_in(db: DB, user: User) -> JSONResponse:
    key = create_session(db, user)
    db.commit()
    response = _authenticated(user)
    response.set_cookie(
        settings.session_cookie_name,
        key,
        max_age=settings.session_max_age_seconds,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )
    response.delete_cookie(PENDING_LOGIN_COOKIE)
    return response


def _find_user(db: DB, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.strip().lower()))


JSONBody = Annotated[dict[str, Any], Body()]


def _queue_verification_email(db: DB, user: User) -> None:
    key = make_email_verification_key(user)
    email = user.email
    after_commit(db, lambda: emails.send_verification_email(email, key))


# Input
# ------------------------------------------------------------------------------


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class SignupInput(BaseModel):
    email: EmailStr
    password: str
    first_name: str = ""
    last_name: str = ""


class EmailInput(BaseModel):
    email: EmailStr


class KeyInput(BaseModel):
    key: str


class ResetPasswordInput(BaseModel):
    key: str
    password: str


class ChangePasswordInput(BaseModel):
    current_password: str = ""
    new_password: str


# Endpoints
# ------------------------------------------------------------------------------


@router.get("/auth/session")
def get_session(user: OptionalUser) -> JSONResponse:
    return _authenticated(user) if user else _unauthenticated()


@router.delete("/auth/session")
def logout(request: Request, db: DB) -> JSONResponse:
    delete_session(db, request.cookies.get(settings.session_cookie_name))
    db.commit()
    response = _unauthenticated()
    response.delete_cookie(settings.session_cookie_name)
    return response


@router.post("/auth/login")
def login(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    if user is not None:
        return _errors(("You are already signed in.", "conflict", None), status=409)
    try:
        data = LoginInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)

    found = _find_user(db, data.email)
    if found is None or not found.is_active or not verify_password(data.password, found.password):
        return _errors(
            (
                "The email address and/or password you specified are not correct.",
                "email_password_mismatch",
                "password",
            ),
        )
    if needs_rehash(found.password):
        found.password = hash_password(data.password)
    if not found.email_verified:
        _queue_verification_email(db, found)
        db.commit()
        return _verification_pending(found)
    return _sign_in(db, found)


@router.post("/auth/signup")
def signup(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    if user is not None:
        return _errors(("You are already signed in.", "conflict", None), status=409)
    if not settings.allow_registration:
        return _errors(("Sign up is closed.", "signup_closed", None), status=403)
    try:
        data = SignupInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)

    email = data.email.strip().lower()
    if _find_user(db, email) is not None:
        return _errors(
            ("A user is already registered with this email address.", "email_taken", "email"),
        )
    problems = password_errors(data.password, [email, data.first_name, data.last_name])
    if problems:
        return _errors(*[(message, "invalid", "password") for message in problems])

    new_user = User(
        email=email,
        password=hash_password(data.password),
        first_name=data.first_name.strip()[:150],
        last_name=data.last_name.strip()[:150],
    )
    db.add(new_user)
    db.flush()
    _queue_verification_email(db, new_user)
    db.commit()
    return _verification_pending(new_user)


@router.post("/auth/email/verify")
def verify_email(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    try:
        data = KeyInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)
    payload = read_email_verification_key(data.key)
    target = db.get(User, payload["user"]) if payload else None
    if target is None or target.email != payload.get("email"):
        return _errors(("Invalid or expired key.", "invalid", "key"))

    target.email_verified = True
    db.commit()
    if user is not None:
        return _authenticated(user)
    # Signed in right away only in the browser that signed up / tried to sign in
    if read_pending_login(request.cookies.get(PENDING_LOGIN_COOKIE)) == target.id:
        return _sign_in(db, target)
    return _unauthenticated()


@router.post("/auth/password/request")
def request_password_reset(request: Request, db: DB, body: JSONBody) -> JSONResponse:
    try:
        data = EmailInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)
    found = _find_user(db, data.email)
    if found is not None and found.is_active:
        key = make_password_reset_key(found)
        email = found.email
        after_commit(db, lambda: emails.send_password_reset_email(email, key))
    else:
        email = str(data.email)
        after_commit(db, lambda: emails.send_unknown_account_email(email))
    db.commit()
    # The same answer either way: it must not reveal who has an account
    return JSONResponse({"status": 200})


@router.post("/auth/password/reset")
def reset_password(request: Request, db: DB, body: JSONBody) -> JSONResponse:
    try:
        data = ResetPasswordInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)
    target = user_for_password_reset_key(db, data.key)
    if target is None:
        return _errors(("The password reset token was invalid.", "invalid_password_reset", "key"))
    problems = password_errors(data.password, [target.email, target.first_name, target.last_name])
    if problems:
        return _errors(*[(message, "invalid", "password") for message in problems])

    target.password = hash_password(data.password)
    # Whoever could open the email can read the inbox: the address is confirmed
    target.email_verified = True
    delete_other_sessions(db, target, keep_key=None)
    db.commit()
    return _unauthenticated()


@router.post("/account/password/change")
def change_password(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    if user is None:
        return _unauthenticated()
    try:
        data = ChangePasswordInput.model_validate(body)
    except ValidationError as error:
        return _invalid_input(error)
    if user.has_usable_password and not verify_password(data.current_password, user.password):
        return _errors(
            ("Please type your current password.", "enter_current_password", "current_password"),
        )
    problems = password_errors(data.new_password, [user.email, user.first_name, user.last_name])
    if problems:
        return _errors(*[(message, "invalid", "new_password") for message in problems])

    user.password = hash_password(data.new_password)
    # Other browsers signed in with the old password are signed out
    delete_other_sessions(db, user, keep_key=request.cookies.get(settings.session_cookie_name))
    db.commit()
    return _authenticated(user)
