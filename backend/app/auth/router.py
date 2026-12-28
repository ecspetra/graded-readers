"""Sign up, sign in, email verification and passwords: /api/auth/..."""

from __future__ import annotations

from fastapi import APIRouter
from fastapi import Request
from fastapi.responses import JSONResponse

from app.config import settings
from app.models import User

from . import accounts
from .deps import DB
from .deps import OptionalUser
from .inputs import ChangePasswordInput
from .inputs import EmailInput
from .inputs import JSONBody
from .inputs import KeyInput
from .inputs import LoginInput
from .inputs import ResetPasswordInput
from .inputs import SignupInput
from .inputs import parse_input
from .responses import PENDING_LOGIN_COOKIE
from .responses import auth_error
from .responses import authenticated
from .responses import signed_in
from .responses import unauthenticated
from .responses import verification_pending
from .security import create_session
from .security import delete_session
from .security import read_pending_login

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/auth/session")
def get_session(user: OptionalUser) -> JSONResponse:
    return authenticated(user) if user else unauthenticated()


@router.delete("/auth/session")
def logout(request: Request, db: DB) -> JSONResponse:
    delete_session(db, request.cookies.get(settings.session_cookie_name))
    db.commit()
    response = unauthenticated()
    response.delete_cookie(settings.session_cookie_name)
    return response


@router.post("/auth/login")
def login(db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    _require_guest(user)
    credentials = parse_input(LoginInput, body)
    account = accounts.check_credentials(db, credentials.email, credentials.password)
    if not account.email_verified:
        accounts.queue_verification_email(db, account)
        db.commit()
        return verification_pending(account)
    return _sign_in(db, account)


@router.post("/auth/signup")
def signup(db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    _require_guest(user)
    if not settings.allow_registration:
        raise auth_error("Sign up is closed.", "signup_closed", status=403)
    account = accounts.sign_up(db, parse_input(SignupInput, body))
    return verification_pending(account)


@router.post("/auth/email/verify")
def verify_email(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    account = accounts.verify_email(db, parse_input(KeyInput, body).key)
    if user is not None:
        return authenticated(user)
    # Signed in right away only in the browser that signed up / tried to sign in
    if read_pending_login(request.cookies.get(PENDING_LOGIN_COOKIE)) == account.id:
        return _sign_in(db, account)
    return unauthenticated()


@router.post("/auth/password/request")
def request_password_reset(db: DB, body: JSONBody) -> JSONResponse:
    accounts.request_password_reset(db, parse_input(EmailInput, body).email)
    # The same answer for unknown emails: it must not reveal who has an account
    return JSONResponse({"status": 200})


@router.post("/auth/password/reset")
def reset_password(db: DB, body: JSONBody) -> JSONResponse:
    reset = parse_input(ResetPasswordInput, body)
    accounts.reset_password(db, reset.key, reset.password)
    return unauthenticated()


@router.post("/account/password/change")
def change_password(request: Request, db: DB, user: OptionalUser, body: JSONBody) -> JSONResponse:
    if user is None:
        return unauthenticated()
    passwords = parse_input(ChangePasswordInput, body)
    accounts.change_password(
        db,
        user,
        passwords.current_password,
        passwords.new_password,
        session_key=request.cookies.get(settings.session_cookie_name),
    )
    return authenticated(user)


def _require_guest(user: User | None) -> None:
    if user is not None:
        raise auth_error("You are already signed in.", "conflict", status=409)


def _sign_in(db: DB, user: User) -> JSONResponse:
    session_key = create_session(db, user)
    db.commit()
    return signed_in(user, session_key)
