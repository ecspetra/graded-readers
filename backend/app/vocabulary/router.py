"""The user's saved words.

GET    /api/vocabulary/?book=&language=&page=&page_size=
POST   /api/vocabulary/            {word, usage_example?, book?, language?}
DELETE /api/vocabulary/{id}/
GET    /api/vocabulary/stats/      totals over all the user's words
"""

from __future__ import annotations

import uuid
from typing import Annotated
from typing import Any

from fastapi import APIRouter
from fastapi import Body
from fastapi import Request
from fastapi import Response
from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import joinedload

from app.auth.deps import DB
from app.auth.deps import CurrentUser
from app.books.enums import Language
from app.books.queries import visible_books_filter
from app.errors import not_found
from app.errors import validation_error
from app.models import Book
from app.models import VocabularyItem
from app.pagination import paginate

router = APIRouter(prefix="/api/vocabulary", tags=["vocabulary"])

DUPLICATE_WORD_ERROR = {"word": "This word is already in your vocabulary."}
VOCABULARY_PAGE_SIZE = 20
WORD_MAX_LENGTH = 255


def _item(item: VocabularyItem) -> dict[str, Any]:
    return {
        "id": item.id,
        "word": item.word,
        "usage_example": item.usage_example,
        "language": item.language,
        "book": item.book_id,
        "book_title": item.book.title if item.book else None,
        "created_at": item.created_at,
    }


@router.get("/")
def list_words(request: Request, db: DB, user: CurrentUser) -> dict[str, Any]:
    query = (
        select(VocabularyItem)
        .options(joinedload(VocabularyItem.book))
        .where(VocabularyItem.user_id == user.id)
        .order_by(VocabularyItem.created_at.desc(), VocabularyItem.id)
    )
    params = request.query_params
    if language := params.get("language"):
        query = query.where(VocabularyItem.language == language)
    if book := params.get("book"):
        try:
            query = query.where(VocabularyItem.book_id == uuid.UUID(book))
        except ValueError:
            return {"count": 0, "next": None, "previous": None, "results": []}
    items, page = paginate(db, request, query, default_size=VOCABULARY_PAGE_SIZE)
    return {**page, "results": [_item(item) for item in items]}


@router.get("/stats/")
def stats(db: DB, user: CurrentUser) -> dict[str, Any]:
    mine = VocabularyItem.user_id == user.id
    total = db.scalar(select(func.count()).select_from(VocabularyItem).where(mine))
    books = db.execute(
        select(Book.id, Book.title)
        .join(VocabularyItem, VocabularyItem.book_id == Book.id)
        .where(mine)
        .distinct()
        .order_by(Book.title, Book.id),
    ).all()
    languages = db.scalars(
        select(VocabularyItem.language).where(mine).distinct().order_by(VocabularyItem.language),
    ).all()
    return {
        "total_words": total,
        "books": [{"id": str(book_id), "title": title} for book_id, title in books],
        "languages": list(languages),
    }


def _validated(db: DB, user: CurrentUser, body: dict[str, Any]) -> VocabularyItem:
    errors: dict[str, str] = {}

    word = body.get("word")
    if word is None:
        errors["word"] = "This field is required."
    elif not isinstance(word, str):
        errors["word"] = "Not a valid string."
    else:
        word = word.strip()
        if not word:
            errors["word"] = "Word cannot be empty."
        elif len(word) > WORD_MAX_LENGTH:
            errors["word"] = f"Ensure this field has no more than {WORD_MAX_LENGTH} characters."

    usage_example = body.get("usage_example") or ""
    if not isinstance(usage_example, str):
        errors["usage_example"] = "Not a valid string."

    book = None
    if (book_id := body.get("book")) is not None:
        # Only the user's own books and public ones; any other id is invalid
        try:
            book = db.scalar(
                select(Book).where(Book.id == uuid.UUID(str(book_id)), visible_books_filter(user)),
            )
        except ValueError:
            book = None
        if book is None:
            errors["book"] = f'Invalid pk "{book_id}" - object does not exist.'

    language = body.get("language")
    if language is not None and language not in Language.values():
        errors["language"] = f'"{language}" is not a valid choice.'
    if errors:
        raise validation_error(errors)

    if book is not None:
        if language is None:
            language = book.language
        elif language != book.language:
            raise validation_error({"language": "Language must match the book's language."})
    elif language is None:
        raise validation_error({"language": "Language is required when no book is given."})

    duplicate = db.scalar(
        select(VocabularyItem.id).where(
            VocabularyItem.user_id == user.id,
            func.lower(VocabularyItem.word) == word.lower(),
            VocabularyItem.language == language,
        ),
    )
    if duplicate is not None:
        raise validation_error(DUPLICATE_WORD_ERROR)

    return VocabularyItem(
        word=word,
        usage_example=usage_example,
        language=language,
        user_id=user.id,
        book_id=book.id if book else None,
        book=book,
    )


@router.post("/", status_code=201)
def add_word(
    db: DB,
    user: CurrentUser,
    body: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    item = _validated(db, user, body)
    db.add(item)
    # Two parallel requests can both pass the duplicate check: the unique
    # index is the final guard
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise validation_error(DUPLICATE_WORD_ERROR) from error
    return _item(item)


@router.delete("/{item_id}/", status_code=204)
def remove_word(item_id: str, db: DB, user: CurrentUser) -> Response:
    detail = "No VocabularyItem matches the given query."
    try:
        parsed_id = uuid.UUID(item_id)
    except ValueError:
        raise not_found(detail) from None
    item = db.scalar(
        select(VocabularyItem).where(
            VocabularyItem.id == parsed_id,
            VocabularyItem.user_id == user.id,
        ),
    )
    if item is None:
        raise not_found(detail)
    db.delete(item)
    db.commit()
    return Response(status_code=204)
