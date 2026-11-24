import io
from unittest import mock

import pytest
import requests
from PIL import Image

from app import storage
from app.books.cover_lookup import Cover
from app.books.cover_lookup import CoverQuery
from app.books.cover_lookup import find_cover
from app.books.services import schedule_cover_lookup
from app.books.tasks import fetch_book_cover
from app.config import settings
from app.db import SessionLocal
from app.models import Book

from .conftest import make_book
from .conftest import reload
from .epub_factory import PNG_BYTES


def image_bytes(
    image_format: str = "JPEG",
    size: tuple[int, int] = (200, 300),
) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", size, "purple").save(buffer, image_format)
    return buffer.getvalue()


def response(status: int = 200, content: bytes = b"", json_data=None) -> mock.Mock:
    resp = mock.Mock(ok=200 <= status < 300, content=content)
    resp.json.return_value = json_data or {}
    return resp


class FakeWeb:
    """Answers requests.get by URL prefix; records every call."""

    def __init__(self, routes: dict[str, mock.Mock]) -> None:
        self.routes = routes
        self.calls: list[tuple[str, dict | None]] = []

    def __call__(self, url, params=None, timeout=None):
        self.calls.append((url, params))
        for prefix, answer in self.routes.items():
            if url.startswith(prefix):
                if isinstance(answer, Exception):
                    raise answer
                return answer
        return response(404)


@pytest.fixture
def web():
    def install(routes):
        fake = FakeWeb(routes)
        patcher = mock.patch("app.books.cover_lookup.requests.get", fake)
        patcher.start()
        installed.append(patcher)
        return fake

    installed: list = []
    yield install
    for patcher in installed:
        patcher.stop()


QUERY = CoverQuery(title="Dracula", authors=["Bram Stoker"], isbn="9780141439846")


class TestFindCover:
    def test_open_library_by_isbn(self, web):
        jpeg = image_bytes()
        fake = web(
            {
                "https://covers.openlibrary.org/b/isbn/9780141439846-L.jpg": response(
                    content=jpeg,
                ),
            },
        )

        cover = find_cover(QUERY)

        assert cover == Cover(data=jpeg, extension="jpg")
        assert fake.calls[0][1] == {"default": "false"}

    def test_open_library_by_title_and_author(self, web):
        png = image_bytes("PNG")
        fake = web(
            {
                "https://openlibrary.org/search.json": response(
                    json_data={"docs": [{"cover_i": 42}]},
                ),
                "https://covers.openlibrary.org/b/id/42-L.jpg": response(content=png),
            },
        )

        cover = find_cover(CoverQuery(title="Dracula", authors=["Bram Stoker"]))

        assert cover == Cover(data=png, extension="png")
        search_params = fake.calls[0][1]
        assert search_params["title"] == "Dracula"
        assert search_params["author"] == "Bram Stoker"

    def test_google_books_is_skipped_without_key(self, web, monkeypatch):
        monkeypatch.setattr(settings, "google_books_api_key", "")
        fake = web({})

        assert find_cover(QUERY) is None
        assert not any("googleapis" in url for url, _ in fake.calls)

    def test_google_books_with_key_and_preferred_zoom(self, web, monkeypatch):
        monkeypatch.setattr(settings, "google_books_api_key", "test-key")
        jpeg = image_bytes()
        links = {"thumbnail": "http://books.google.com/content?id=1&zoom=1"}
        fake = web(
            {
                "https://www.googleapis.com/books/v1/volumes": response(
                    json_data={"items": [{"volumeInfo": {"imageLinks": links}}]},
                ),
                "https://books.google.com/content": response(content=jpeg),
            },
        )

        cover = find_cover(QUERY)

        assert cover == Cover(data=jpeg, extension="jpg")
        google_search = next(params for url, params in fake.calls if "googleapis" in url)
        assert google_search == {
            "q": "isbn:9780141439846",
            "key": "test-key",
            "maxResults": 1,
        }
        assert fake.calls[-1][0] == "https://books.google.com/content?id=1&zoom=3"

    def test_rejects_html_and_placeholder_images(self, web):
        web(
            {
                "https://covers.openlibrary.org/b/isbn/": response(
                    content=b"<html>Not found</html>",
                ),
                "https://openlibrary.org/search.json": response(
                    json_data={"docs": [{"cover_i": 7}]},
                ),
                "https://covers.openlibrary.org/b/id/7-L.jpg": response(
                    content=image_bytes(size=(1, 1)),
                ),
            },
        )

        assert find_cover(QUERY) is None

    def test_failing_provider_is_skipped(self, web, monkeypatch):
        monkeypatch.setattr(settings, "google_books_api_key", "test-key")
        jpeg = image_bytes()
        web(
            {
                "https://covers.openlibrary.org": requests.ConnectionError("down"),
                "https://openlibrary.org": requests.ConnectionError("down"),
                "https://www.googleapis.com/books/v1/volumes": response(
                    json_data={
                        "items": [
                            {"volumeInfo": {"imageLinks": {"large": "https://g/c"}}},
                        ],
                    },
                ),
                "https://g/c": response(content=jpeg),
            },
        )

        assert find_cover(QUERY) == Cover(data=jpeg, extension="jpg")

    def test_nothing_to_search_by(self, web):
        fake = web({})

        assert find_cover(CoverQuery(title="")) is None
        assert fake.calls == []


class TestFetchBookCoverTask:
    @pytest.fixture
    def book(self) -> Book:
        return make_book(
            title="Dracula",
            authors=["Bram Stoker"],
            isbn="9780141439846",
        )

    def test_saves_found_cover(self, book):
        jpeg = image_bytes()
        with mock.patch(
            "app.books.tasks.find_cover",
            return_value=Cover(data=jpeg, extension="jpg"),
        ) as find:
            assert fetch_book_cover(str(book.id)) is True

        saved = reload(Book, book.id)
        assert saved.cover.endswith(".jpg")
        assert storage.read(saved.cover) == jpeg
        assert find.call_args.args[0] == CoverQuery(
            title="Dracula",
            authors=["Bram Stoker"],
            isbn="9780141439846",
        )

    def test_nothing_found(self, book):
        with mock.patch("app.books.tasks.find_cover", return_value=None):
            assert fetch_book_cover(str(book.id)) is False

        assert not reload(Book, book.id).cover

    def test_book_with_cover_is_skipped(self, db, book):
        db.merge(book).cover = storage.save(f"books/{book.id}/cover/cover.png", PNG_BYTES)
        db.commit()
        with mock.patch("app.books.tasks.find_cover") as find:
            assert fetch_book_cover(str(book.id)) is None
        find.assert_not_called()

    def test_deleted_book(self, db, book):
        db.delete(db.merge(book))
        db.commit()

        assert fetch_book_cover(str(book.id)) is None

    def test_scheduled_only_for_book_without_cover(self, book, queued):
        with SessionLocal() as db:
            schedule_cover_lookup(db, db.merge(book))
            db.commit()
        assert queued.of("fetch_book_cover") == [((str(book.id),), {})]

        with SessionLocal() as db:
            merged = db.merge(book)
            merged.cover = "books/x/cover/cover.png"
            schedule_cover_lookup(db, merged)
            db.commit()
        assert len(queued.of("fetch_book_cover")) == 1
