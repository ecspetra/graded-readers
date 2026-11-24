"""The signed-in user's account.

GET    /api/users/me/  profile, free conversions left, statistics
PATCH  /api/users/me/  {first_name?, last_name?}
DELETE /api/users/me/  delete the account with all its books and words
"""

from __future__ import annotations

from typing import Annotated
from typing import Any

from fastapi import APIRouter
from fastapi import Body
from fastapi import Request
from fastapi import Response
from sqlalchemy import func
from sqlalchemy import select

from app.auth.deps import DB
from app.auth.deps import CurrentUser
from app.books.services import delete_user
from app.config import settings
from app.errors import validation_error
from app.models import ReadingState
from app.models import User
from app.models import VocabularyItem

router = APIRouter(prefix="/api/users", tags=["users"])

NAME_MAX_LENGTH = 150


def _user(db: DB, user: User) -> dict[str, Any]:
    books_finished = db.scalar(
        select(func.count())
        .select_from(ReadingState)
        .where(ReadingState.user_id == user.id, ReadingState.finished_at.is_not(None)),
    )
    words_saved = db.scalar(
        select(func.count()).select_from(VocabularyItem).where(VocabularyItem.user_id == user.id),
    )
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "conversions_limit": user.conversions_limit,
        "conversions_used": user.conversions_used,
        "conversions_left": user.conversions_left,
        "books_finished": books_finished,
        "words_saved": words_saved,
    }


@router.get("/me/")
def get_me(db: DB, user: CurrentUser) -> dict[str, Any]:
    return _user(db, user)


@router.patch("/me/")
def update_me(
    db: DB,
    user: CurrentUser,
    body: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    # Email changes would need verification; the counters are the server's
    errors = {}
    for field in ("first_name", "last_name"):
        if field not in body:
            continue
        value = body[field]
        if not isinstance(value, str):
            errors[field] = "Not a valid string."
        elif len(value) > NAME_MAX_LENGTH:
            errors[field] = f"Ensure this field has no more than {NAME_MAX_LENGTH} characters."
        else:
            setattr(user, field, value.strip())
    if errors:
        db.rollback()
        raise validation_error(errors)
    db.commit()
    return _user(db, user)


@router.delete("/me/", status_code=204)
def delete_me(request: Request, db: DB, user: CurrentUser) -> Response:
    # Cascades to sessions, books, versions, reading states and vocabulary
    delete_user(db, user)
    response = Response(status_code=204)
    if request.cookies.get(settings.session_cookie_name):
        response.delete_cookie(settings.session_cookie_name)
    return response
