# ruff: noqa: PLR2004 - expected values in assertions
from unittest import mock

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from graded_readers.books.content import get_or_create_content
from graded_readers.books.content import parse_content
from graded_readers.books.models import Book
from graded_readers.books.models import BookContent
from graded_readers.books.models import GradedVersion
from graded_readers.users.tests.factories import UserFactory

from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

pytestmark = pytest.mark.django_db


def make_book(user=None, data: bytes | None = None) -> Book:
    return Book.objects.create(
        title="Test",
        language="en",
        user=user,
        original_file=SimpleUploadedFile("book.epub", data or make_simple_epub()),
    )


def parsed_book(user=None, data: bytes | None = None) -> Book:
    book = make_book(user, data)
    parse_content(get_or_create_content(book))
    return book


@pytest.fixture
def client(user) -> APIClient:
    api_client = APIClient()
    api_client.force_authenticate(user)
    return api_client


class TestContentMeta:
    def test_returns_status_totals_and_toc(self, client, user):
        book = parsed_book(user)

        response = client.get(f"/api/books/{book.id}/content/")

        assert response.status_code == 200
        assert response.data["status"] == "done"
        assert response.data["total_blocks"] == 6
        assert response.data["toc"][0] == {
            "title": "Chapter One",
            "level": 1,
            "block_index": 1,
            "page": 1,
        }
        assert response.data["total_pages"] == 1
        assert response.data["total_words"] == 6
        assert response["ETag"]

    def test_not_modified_with_etag(self, client, user):
        book = parsed_book(user)
        etag = client.get(f"/api/books/{book.id}/content/")["ETag"]

        response = client.get(f"/api/books/{book.id}/content/", HTTP_IF_NONE_MATCH=etag)

        assert response.status_code == 304

    def test_pending_content_reports_status(self, client, user):
        book = make_book(user)
        get_or_create_content(book)

        response = client.get(f"/api/books/{book.id}/content/")

        assert response.status_code == 200
        assert response.data["status"] == "pending"
        assert response.data["toc"] == []

    def test_no_content_is_404(self, client, user):
        book = make_book(user)

        assert client.get(f"/api/books/{book.id}/content/").status_code == 404


class TestContentBlocks:
    def test_range_and_next_from(self, client, user):
        book = parsed_book(user)

        first = client.get(
            f"/api/books/{book.id}/content/blocks/",
            {"from": 0, "limit": 4},
        )
        second = client.get(
            f"/api/books/{book.id}/content/blocks/",
            {"from": 4, "limit": 4},
        )

        assert [b["index"] for b in first.data["blocks"]] == [0, 1, 2, 3]
        assert first.data["next_from"] == 4
        assert [b["index"] for b in second.data["blocks"]] == [4, 5]
        assert second.data["next_from"] is None
        assert second.data["blocks"][1] == {
            "index": 5,
            "type": "paragraph",
            "html": "<p>Third paragraph.</p>",
            "text_length": 16,
            "previous_text_length": first.data["blocks"][3]["previous_text_length"]
            + 11
            + 11,
        }

    def test_defaults(self, client, user):
        book = parsed_book(user)

        response = client.get(f"/api/books/{book.id}/content/blocks/")

        assert len(response.data["blocks"]) == 6
        assert response.data["total_blocks"] == 6

    def test_out_of_range_is_empty_not_error(self, client, user):
        book = parsed_book(user)

        response = client.get(f"/api/books/{book.id}/content/blocks/", {"from": 1000})

        assert response.status_code == 200
        assert response.data["blocks"] == []
        assert response.data["next_from"] is None

    @pytest.mark.parametrize(
        "params",
        [{"from": -1}, {"from": "x"}, {"limit": 0}, {"limit": 201}],
    )
    def test_invalid_params(self, client, user, params):
        book = parsed_book(user)

        response = client.get(f"/api/books/{book.id}/content/blocks/", params)

        assert response.status_code == 400

    def test_not_ready_is_409(self, client, user):
        book = make_book(user)
        get_or_create_content(book)

        response = client.get(f"/api/books/{book.id}/content/blocks/")

        assert response.status_code == 409
        assert response.data["status"] == "pending"

    def test_single_query_for_blocks(self, client, user, django_assert_max_num_queries):
        book = parsed_book(user)

        # session/user + book + content + blocks
        with django_assert_max_num_queries(5):
            client.get(f"/api/books/{book.id}/content/blocks/")


class TestContentPages:
    @pytest.fixture(autouse=True)
    def _small_pages(self, settings):
        settings.BOOK_PAGE_WORDS = 2

    def test_returns_one_page(self, client, user):
        book = parsed_book(user)

        response = client.get(f"/api/books/{book.id}/content/pages/2/")

        assert response.status_code == 200
        assert response.data == {
            "number": 2,
            "html": "<p>Second one.</p>",
            "word_count": 2,
            "total_pages": 3,
        }
        assert response["ETag"]

    def test_page_out_of_range_is_404(self, client, user):
        book = parsed_book(user)

        assert client.get(f"/api/books/{book.id}/content/pages/0/").status_code == 404
        assert client.get(f"/api/books/{book.id}/content/pages/4/").status_code == 404

    def test_not_ready_is_409(self, client, user):
        book = make_book(user)
        get_or_create_content(book)

        response = client.get(f"/api/books/{book.id}/content/pages/1/")

        assert response.status_code == 409

    def test_other_users_book_is_404(self, client):
        book = parsed_book(UserFactory.create())

        assert client.get(f"/api/books/{book.id}/content/pages/1/").status_code == 404

    def test_graded_version_page(self, client, user):
        version = GradedVersion.objects.create(
            book=make_book(user),
            language="en",
            level="A2",
            file=SimpleUploadedFile(
                "a2.epub",
                make_epub([("a.xhtml", xhtml("<p>One two three.</p>"))]),
            ),
        )
        parse_content(get_or_create_content(version))

        first = client.get(f"/api/graded-versions/{version.id}/content/pages/1/")
        second = client.get(f"/api/graded-versions/{version.id}/content/pages/2/")

        assert first.data["html"] == "<p>One two</p>"
        assert second.data["html"] == '<p data-continued="">three.</p>'


class TestAccess:
    def test_public_book_visible_to_any_user(self, client):
        book = parsed_book(user=None)

        assert client.get(f"/api/books/{book.id}/content/blocks/").status_code == 200

    def test_other_users_book_is_404(self, client):
        book = parsed_book(UserFactory.create())

        assert client.get(f"/api/books/{book.id}/content/").status_code == 404
        assert client.get(f"/api/books/{book.id}/content/blocks/").status_code == 404

    def test_anonymous_cannot_read_private_book(self, user):
        book = parsed_book(user)

        response = APIClient().get(f"/api/books/{book.id}/content/")

        assert response.status_code == 404

    def test_anonymous_can_read_catalog_book(self):
        book = parsed_book(user=None)

        response = APIClient().get(f"/api/books/{book.id}/content/pages/1/")

        assert response.status_code == 200


class TestGradedVersionContent:
    def make_version(self, owner) -> GradedVersion:
        version = GradedVersion.objects.create(
            book=make_book(owner),
            language="en",
            level="A2",
            file=SimpleUploadedFile(
                "a2.epub",
                make_epub([("a.xhtml", xhtml("<p>Easy.</p>"))]),
            ),
        )
        parse_content(get_or_create_content(version))
        return version

    def test_version_text(self, client, user):
        version = self.make_version(user)

        meta = client.get(f"/api/graded-versions/{version.id}/content/")
        blocks = client.get(f"/api/graded-versions/{version.id}/content/blocks/")

        assert meta.data["total_blocks"] == 1
        assert blocks.data["blocks"][0]["html"] == "<p>Easy.</p>"

    def test_other_users_version_is_404(self, client):
        version = self.make_version(UserFactory.create())

        assert (
            client.get(f"/api/graded-versions/{version.id}/content/").status_code == 404
        )


class TestUploadSchedulesParsing:
    def test_create_book_queues_parsing(
        self,
        client,
        django_capture_on_commit_callbacks,
    ):
        with (
            mock.patch("graded_readers.books.tasks.parse_book_content.delay") as delay,
            django_capture_on_commit_callbacks(execute=True),
        ):
            response = client.post(
                "/api/books/",
                {
                    "title": "Uploaded",
                    "language": "en",
                    "original_file": SimpleUploadedFile("b.epub", make_simple_epub()),
                },
                format="multipart",
            )

        assert response.status_code == 201
        content = BookContent.objects.get(book_id=response.data["id"])
        delay.assert_called_once_with(str(content.id), force=False)
