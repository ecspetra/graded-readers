import pytest

from app import storage
from app.books.content import get_or_create_content
from app.books.content import parse_content
from app.config import settings
from app.db import SessionLocal
from app.models import GradedVersion

from .conftest import create
from .conftest import make_book
from .conftest import make_user
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml


def book_with_content(user=None, *, parse: bool = True):
    book = make_book(user, data=make_simple_epub(), title="Test")
    with SessionLocal() as db:
        content = get_or_create_content(db, db.merge(book))
        db.commit()
        if parse:
            parse_content(db, content)
    return book


def parsed_version(owner, inner: str = "<p>Easy.</p>") -> GradedVersion:
    book = make_book(owner, data=make_simple_epub())
    version = create(GradedVersion(book_id=book.id, language="en", level="A2", status="done"))
    with SessionLocal() as db:
        version = db.merge(version)
        version.file = storage.save(
            f"books/{book.id}/graded/{version.id}/a2.epub",
            make_epub([("a.xhtml", xhtml(inner))]),
        )
        db.commit()
        parse_content(db, get_or_create_content(db, version))
    return version


class TestContentMeta:
    def test_returns_status_totals_and_toc(self, client, user):
        book = book_with_content(user)

        response = client.get(f"/api/books/{book.id}/content/")

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "done"
        assert data["total_blocks"] == 6
        assert data["toc"][0] == {"title": "Chapter One", "level": 1, "block_index": 1, "page": 1}
        assert data["total_pages"] == 1
        assert data["total_words"] == 6
        assert response.headers["ETag"]

    def test_not_modified_with_etag(self, client, user):
        book = book_with_content(user)
        etag = client.get(f"/api/books/{book.id}/content/").headers["ETag"]

        response = client.get(f"/api/books/{book.id}/content/", headers={"If-None-Match": etag})

        assert response.status_code == 304

    def test_pending_content_reports_status(self, client, user):
        book = book_with_content(user, parse=False)

        response = client.get(f"/api/books/{book.id}/content/")

        assert response.status_code == 200
        assert response.json()["status"] == "pending"
        assert response.json()["toc"] == []

    def test_no_content_is_404(self, client, user):
        book = make_book(user)

        assert client.get(f"/api/books/{book.id}/content/").status_code == 404


class TestContentBlocks:
    def test_range_and_next_from(self, client, user):
        book = book_with_content(user)
        url = f"/api/books/{book.id}/content/blocks/"

        first = client.get(url, params={"from": 0, "limit": 4}).json()
        second = client.get(url, params={"from": 4, "limit": 4}).json()

        assert [b["index"] for b in first["blocks"]] == [0, 1, 2, 3]
        assert first["next_from"] == 4
        assert [b["index"] for b in second["blocks"]] == [4, 5]
        assert second["next_from"] is None
        assert second["blocks"][1] == {
            "index": 5,
            "type": "paragraph",
            "html": "<p>Third paragraph.</p>",
            "text_length": 16,
            "previous_text_length": first["blocks"][3]["previous_text_length"] + 11 + 11,
        }

    def test_defaults(self, client, user):
        book = book_with_content(user)

        data = client.get(f"/api/books/{book.id}/content/blocks/").json()

        assert len(data["blocks"]) == 6
        assert data["total_blocks"] == 6

    def test_out_of_range_is_empty_not_error(self, client, user):
        book = book_with_content(user)

        response = client.get(f"/api/books/{book.id}/content/blocks/", params={"from": 1000})

        assert response.status_code == 200
        assert response.json()["blocks"] == []
        assert response.json()["next_from"] is None

    @pytest.mark.parametrize("params", [{"from": -1}, {"from": "x"}, {"limit": 0}, {"limit": 201}])
    def test_invalid_params(self, client, user, params):
        book = book_with_content(user)

        response = client.get(f"/api/books/{book.id}/content/blocks/", params=params)

        assert response.status_code == 400

    def test_not_ready_is_409(self, client, user):
        book = book_with_content(user, parse=False)

        response = client.get(f"/api/books/{book.id}/content/blocks/")

        assert response.status_code == 409
        assert response.json()["status"] == "pending"

    def test_few_queries_for_blocks(self, client, user, count_queries):
        book = book_with_content(user)

        # session/user + book + content + blocks
        with count_queries() as statements:
            client.get(f"/api/books/{book.id}/content/blocks/")

        assert len(statements) <= 5


class TestContentPages:
    @pytest.fixture(autouse=True)
    def _small_pages(self, monkeypatch):
        monkeypatch.setattr(settings, "book_page_words", 2)

    def test_returns_one_page(self, client, user):
        book = book_with_content(user)

        response = client.get(f"/api/books/{book.id}/content/pages/2/")

        assert response.status_code == 200
        assert response.json() == {
            "number": 2,
            "html": "<p>Second one.</p>",
            "word_count": 2,
            "total_pages": 3,
        }
        assert response.headers["ETag"]

    def test_page_out_of_range_is_404(self, client, user):
        book = book_with_content(user)

        assert client.get(f"/api/books/{book.id}/content/pages/0/").status_code == 404
        assert client.get(f"/api/books/{book.id}/content/pages/4/").status_code == 404

    def test_not_ready_is_409(self, client, user):
        book = book_with_content(user, parse=False)

        assert client.get(f"/api/books/{book.id}/content/pages/1/").status_code == 409

    def test_other_users_book_is_404(self, client):
        book = book_with_content(make_user())

        assert client.get(f"/api/books/{book.id}/content/pages/1/").status_code == 404

    def test_graded_version_page(self, client, user):
        version = parsed_version(user, "<p>One two three.</p>")

        first = client.get(f"/api/graded-versions/{version.id}/content/pages/1/")
        second = client.get(f"/api/graded-versions/{version.id}/content/pages/2/")

        assert first.json()["html"] == "<p>One two</p>"
        assert second.json()["html"] == '<p data-continued="">three.</p>'


class TestAccess:
    def test_public_book_visible_to_any_user(self, client):
        book = book_with_content(user=None)

        assert client.get(f"/api/books/{book.id}/content/blocks/").status_code == 200

    def test_other_users_book_is_404(self, client):
        book = book_with_content(make_user())

        assert client.get(f"/api/books/{book.id}/content/").status_code == 404
        assert client.get(f"/api/books/{book.id}/content/blocks/").status_code == 404

    def test_anonymous_cannot_read_private_book(self, guest, user):
        book = book_with_content(user)

        assert guest.get(f"/api/books/{book.id}/content/").status_code == 404

    def test_anonymous_can_read_catalog_book(self, guest):
        book = book_with_content(user=None)

        assert guest.get(f"/api/books/{book.id}/content/pages/1/").status_code == 200


class TestGradedVersionContent:
    def test_version_text(self, client, user):
        version = parsed_version(user)

        meta = client.get(f"/api/graded-versions/{version.id}/content/").json()
        blocks = client.get(f"/api/graded-versions/{version.id}/content/blocks/").json()

        assert meta["total_blocks"] == 1
        assert blocks["blocks"][0]["html"] == "<p>Easy.</p>"

    def test_other_users_version_is_404(self, client):
        version = parsed_version(make_user())

        assert client.get(f"/api/graded-versions/{version.id}/content/").status_code == 404
