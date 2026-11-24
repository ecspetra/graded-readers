"""Error responses in the format the frontend already understands (the DRF one).

* {"detail": "..."} for 403/404/409 and similar,
* {"field": ["message", ...]} for invalid input (400).
"""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI
from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class APIError(Exception):
    def __init__(self, status_code: int, body: dict[str, Any]) -> None:
        super().__init__(body)
        self.status_code = status_code
        self.body = body


def validation_error(errors: dict[str, str | list[str]]) -> APIError:
    """400 with DRF-style field errors: every message list-wrapped."""
    return APIError(
        400,
        {field: [m] if isinstance(m, str) else m for field, m in errors.items()},
    )


def not_found(detail: str = "No Book matches the given query.") -> APIError:
    return APIError(404, {"detail": detail})


def permission_denied(detail: str, code: str | None = None) -> APIError:
    body: dict[str, Any] = {"detail": detail}
    if code:
        body["code"] = code
    return APIError(403, body)


NOT_AUTHENTICATED = "Authentication credentials were not provided."

_MESSAGES = {
    "missing": "This field is required.",
    "bool_parsing": "Must be a valid boolean.",
    "bool_type": "Must be a valid boolean.",
    "float_parsing": "A valid number is required.",
    "float_type": "A valid number is required.",
    "int_parsing": "A valid integer is required.",
    "uuid_parsing": "Must be a valid UUID.",
    "string_type": "Not a valid string.",
}


def _message(error: dict[str, Any]) -> str:
    kind = error.get("type", "")
    if kind == "enum":
        return f'"{error.get("input")}" is not a valid choice.'
    if kind in {"less_than_equal", "greater_than_equal"}:
        ctx = error.get("ctx", {})
        if "le" in ctx:
            return f"Ensure this value is less than or equal to {ctx['le']}."
        return f"Ensure this value is greater than or equal to {ctx['ge']}."
    if kind == "value_error":
        return str(error.get("ctx", {}).get("error", error.get("msg", "")))
    return _MESSAGES.get(kind, error.get("msg", "Invalid value."))


def _field(error: dict[str, Any]) -> str:
    location = [str(part) for part in error.get("loc", ()) if part not in {"body", "query", "path"}]
    return location[0] if location else "non_field_errors"


async def _validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    body: dict[str, list[str]] = {}
    for error in exc.errors():
        body.setdefault(_field(error), []).append(_message(error))
    return JSONResponse(body, status_code=400)


async def _api_error_handler(_: Request, exc: APIError) -> JSONResponse:
    return JSONResponse(exc.body, status_code=exc.status_code)


async def _http_error_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
    body = exc.detail if isinstance(exc.detail, dict) else {"detail": exc.detail}
    return JSONResponse(body, status_code=exc.status_code, headers=exc.headers)


def install(app: FastAPI) -> None:
    app.add_exception_handler(RequestValidationError, _validation_handler)
    app.add_exception_handler(APIError, _api_error_handler)
    app.add_exception_handler(StarletteHTTPException, _http_error_handler)
