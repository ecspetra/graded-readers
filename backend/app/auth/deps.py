"""Who is making the request: FastAPI dependencies and the CSRF middleware."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends
from fastapi import Request
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from starlette.responses import Response

from app.config import settings
from app.db import get_db
from app.errors import NOT_AUTHENTICATED
from app.errors import APIError
from app.models import User

from .security import csrf_tokens_match
from .security import new_csrf_token
from .security import user_for_session

DB = Annotated[Session, Depends(get_db)]

SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}


def get_optional_user(request: Request, db: DB) -> User | None:
    user = user_for_session(db, request.cookies.get(settings.session_cookie_name))
    request.state.user = user
    return user


def get_current_user(user: Annotated[User | None, Depends(get_optional_user)]) -> User:
    # 403 like DRF's session authentication: the frontend expects it
    if user is None:
        raise APIError(403, {"detail": NOT_AUTHENTICATED})
    return user


OptionalUser = Annotated[User | None, Depends(get_optional_user)]
CurrentUser = Annotated[User, Depends(get_current_user)]


class CSRFMiddleware(BaseHTTPMiddleware):
    """Double-submit cookie, as the frontend's axios client is set up for.

    Every response carries a csrftoken cookie (readable by JavaScript); every
    unsafe request to the API must repeat it in the X-CSRFToken header. Another
    site can make the browser send the cookie but can't read it to set the header.
    """

    async def dispatch(self, request: Request, call_next) -> Response:
        cookie = request.cookies.get(settings.csrf_cookie_name)
        if request.method not in SAFE_METHODS and request.url.path.startswith("/api/"):
            header = request.headers.get(settings.csrf_header_name)
            if not csrf_tokens_match(cookie, header):
                return JSONResponse(
                    {"detail": "CSRF Failed: CSRF token missing or incorrect."},
                    status_code=403,
                )
        response = await call_next(request)
        if not cookie:
            response.set_cookie(
                settings.csrf_cookie_name,
                new_csrf_token(),
                max_age=365 * 24 * 60 * 60,
                samesite="lax",
                secure=settings.cookie_secure,
                httponly=False,
            )
        return response
