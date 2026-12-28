"""Responses in the shape of django-allauth's headless API, which the frontend expects.

{"status": 200, "data": {"user": {...}}, "meta": {"is_authenticated": true}}
{"status": 401, "data": {"flows": [{"id": "verify_email", "is_pending": true}]},
 "meta": {"is_authenticated": false}}
{"status": 400, "errors": [{"message": "...", "code": "...", "param": "email"}]}
"""

from __future__ import annotations

from typing import Any

from fastapi.responses import JSONResponse

from app.config import settings
from app.errors import APIError
from app.models import User

from .security import make_pending_login

PENDING_LOGIN_COOKIE = "pending_login"

LOGIN_FLOW = {"id": "login"}
SIGNUP_FLOW = {"id": "signup"}
PASSWORD_RESET_FLOW = {"id": "password_reset_by_code"}
PENDING_VERIFICATION_FLOW = {"id": "verify_email", "is_pending": True}


def authenticated(user: User) -> JSONResponse:
    user_fields = {
        "id": user.id,
        "display": user.full_name or user.email,
        "email": user.email,
        "has_usable_password": user.has_usable_password,
    }
    return JSONResponse(
        {"status": 200, "data": {"user": user_fields}, "meta": {"is_authenticated": True}},
    )


def signed_in(user: User, session_key: str) -> JSONResponse:
    response = authenticated(user)
    _set_private_cookie(
        response,
        settings.session_cookie_name,
        session_key,
        settings.session_max_age_seconds,
    )
    response.delete_cookie(PENDING_LOGIN_COOKIE)
    return response


def unauthenticated() -> JSONResponse:
    return _unauthenticated([LOGIN_FLOW, SIGNUP_FLOW, PASSWORD_RESET_FLOW])


def verification_pending(user: User) -> JSONResponse:
    response = _unauthenticated([LOGIN_FLOW, SIGNUP_FLOW, PENDING_VERIFICATION_FLOW])
    _set_private_cookie(
        response,
        PENDING_LOGIN_COOKIE,
        make_pending_login(user),
        settings.email_verification_max_age_seconds,
    )
    return response


def _unauthenticated(flows: list[dict[str, Any]]) -> JSONResponse:
    return JSONResponse(
        {"status": 401, "data": {"flows": flows}, "meta": {"is_authenticated": False}},
        status_code=401,
    )


def _set_private_cookie(response: JSONResponse, name: str, value: str, max_age: int) -> None:
    response.set_cookie(
        name,
        value,
        max_age=max_age,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


def auth_error(
    message: str,
    code: str,
    *,
    param: str | None = None,
    status: int = 400,
) -> APIError:
    error = {"message": message, "code": code}
    if param:
        error["param"] = param
    return APIError(status, {"status": status, "errors": [error]})


def invalid_input(messages: list[tuple[str, str]]) -> APIError:
    """400 with every (message, param)."""
    errors = [
        {"message": message, "code": "invalid", "param": param} for message, param in messages
    ]
    return APIError(400, {"status": 400, "errors": errors})
