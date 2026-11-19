# ruff: noqa: PLR2004 - expected values in assertions
from unittest import mock

import pytest
from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.epub_parser import read_epub_metadata
from graded_readers.books.models import Book
from graded_readers.books.models import GradedVersion
from graded_readers.books.models import ReadingState
from graded_readers.users.tests.factories import UserFactory

from .epub_factory import PNG_BYTES
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

pytestmark = pytest.mark.django_db

URL = "/api/books/"

METADATA = (
    '<dc:identifier id="id">urn:isbn:978-0-14-143951-8</dc:identifier>'
    "<dc:title>Pride and Prejudice</dc:title>"
    "<dc:creator>Jane Austen</dc:creator>"
    "<dc:language>en-GB</dc:language>"
    "<dc:publisher>Penguin</dc:publisher>"
    "<dc:date>1813-01-28</dc:date>"
    "<dc:description>&lt;p&gt;A novel.&lt;/p&gt;</dc:description>"
    '<meta name="cover" content="img0"/>'
)


def make_book(user=None, **kwargs) -> Book:
    return Book.objects.create(
        title=kwargs.pop("title", "Book"),
        language=kwargs.pop("language", "en"),
        user=user,
        original_file=SimpleUploadedFile("book.epub", b"epub"),
        **kwargs,
    )


def epub_upload(
    metadata: str = METADATA,
    name: str = "book.epub",
) -> SimpleUploadedFile:
    data = make_epub(
        [("ch1.xhtml", xhtml("<p>Text.</p>"))],
        images={"cover.png": PNG_BYTES},
        metadata=metadata,
    )
    return SimpleUploadedFile(name, data, content_type="application/epub+zip")


def auth_client(user) -> APIClient:
    client = APIClient()
    client.force_authenticate(user)
    return client


@pytest.fixture
def client(user) -> APIClient:
    return auth_client(user)


@pytest.fixture(autouse=True)
def _no_celery():
    with mock.patch("graded_readers.books.tasks.parse_book_content.delay"):
        yield


def ids(response) -> set[str]:
    return {book["id"] for book in response.data["results"]}


class TestVisibility:
    def test_guest_sees_only_catalog(self, user):
        public = make_book()
        make_book(user)

        response = APIClient().get(URL)

        assert response.status_code == 200
        assert ids(response) == {str(public.id)}

    def test_user_sees_catalog_and_own_books_in_their_sections(self, client, user):
        public = make_book()
        own = make_book(user)
        GradedVersion.objects.create(book=own, language="es", level="A1")
        foreign = make_book(UserFactory.create())

        assert ids(client.get(URL, {"list": "public_library"})) == {str(public.id)}
        assert ids(client.get(URL, {"list": "my_books"})) == {str(own.id)}
        assert client.get(f"{URL}{foreign.id}/").status_code == 404

    def test_unconverted_own_book_is_hidden_from_lists(self, client, user):
        uploaded = make_book(user)
        converting = make_book(user, title="Converting")
        GradedVersion.objects.create(book=converting, language="es", level="A1")
        client.patch(
            f"{URL}{uploaded.id}/reading-state/",
            {"is_favorite": True},
            format="json",
        )

        assert ids(client.get(URL, {"list": "my_books"})) == {str(converting.id)}
        assert ids(client.get(URL, {"list": "favorites"})) == set()
        # The book page itself still opens (the conversion flow needs it)
        assert client.get(f"{URL}{uploaded.id}/").status_code == 200

    def test_guest_gets_empty_personal_lists(self):
        make_book()

        assert APIClient().get(URL, {"list": "my_books"}).data["count"] == 0

    def test_list_queries_do_not_grow_with_books(
        self,
        client,
        user,
        django_assert_max_num_queries,
    ):
        for _ in range(5):
            book = make_book()
            GradedVersion.objects.create(
                book=book,
                language="en",
                level="A1",
                status="done",
            )
        with django_assert_max_num_queries(6):
            client.get(URL)


class TestFilters:
    def test_search_level_tag_and_language(self, client):
        a = make_book(title="Moby Dick", authors=["Herman Melville"], tags=["sea"])
        b = make_book(title="Dracula", language="fr")
        GradedVersion.objects.create(book=a, language="es", level="B1", status="done")
        GradedVersion.objects.create(
            book=b,
            language="es",
            level="A2",
            status="pending",
        )

        assert ids(client.get(URL, {"search": "melville"})) == {str(a.id)}
        assert ids(client.get(URL, {"tag": "sea"})) == {str(a.id)}
        assert ids(client.get(URL, {"level": "B1"})) == {str(a.id)}
        # A pending version doesn't count yet
        assert ids(client.get(URL, {"level": "A2"})) == set()
        assert ids(client.get(URL, {"language": "es"})) == {str(a.id)}
        assert ids(client.get(URL, {"language": "fr"})) == {str(b.id)}

    def test_book_with_many_matching_versions_is_listed_once(self, client, user):
        book = make_book()
        for level in ("A1", "A2", "B1"):
            GradedVersion.objects.create(
                book=book,
                language="en",
                level=level,
                status=ConversionStatus.DONE,
            )
        client.patch(
            f"{URL}{book.id}/reading-state/",
            {"is_favorite": True},
            format="json",
        )

        for params in ({}, {"language": "en"}, {"level": "A2"}, {"list": "favorites"}):
            for list_params in (params, {**params, "list": "favorites"}):
                results = client.get(URL, list_params).data["results"]
                assert [b["id"] for b in results] == [str(book.id)], list_params


class TestUpload:
    def test_fills_book_from_epub_and_owner_is_uploader(self, client, user):
        other = UserFactory.create()

        response = client.post(
            URL,
            {"original_file": epub_upload(), "user": other.id, "title": "Hacked"},
            format="multipart",
        )

        assert response.status_code == 201, response.data
        book = Book.objects.get(id=response.data["id"])
        assert book.user == user
        assert book.title == "Pride and Prejudice"
        assert book.authors == ["Jane Austen"]
        assert book.language == "en"
        assert book.isbn == "9780141439518"
        assert str(book.publish_date) == "1813-01-28"
        assert book.description == "A novel."
        assert book.cover
        # The level is detected once the text is parsed (in Celery)
        assert response.data["level"] == ""
        assert response.data["text_status"] == "pending"

    def test_detail_shows_the_detected_level(self, client):
        book = make_book(level="B2")

        response = client.get(f"{URL}{book.id}/")

        assert response.data["level"] == "B2"

    def test_rejects_non_epub_and_unsupported_language(self, client):
        not_epub = SimpleUploadedFile("book.txt", b"hello")
        assert client.post(URL, {"original_file": not_epub}).status_code == 400

        broken = SimpleUploadedFile("book.epub", b"not a zip")
        assert client.post(URL, {"original_file": broken}).status_code == 400

        japanese = epub_upload("<dc:title>T</dc:title><dc:language>ja</dc:language>")
        response = client.post(URL, {"original_file": japanese})
        assert response.status_code == 400
        assert "original_file" in response.data

    def test_rejects_too_large_file(self, client):
        with mock.patch("graded_readers.books.models.MAX_EPUB_SIZE", 10):
            response = client.post(URL, {"original_file": epub_upload()})

        assert response.status_code == 400

    def test_duplicate_isbn_is_400(self, client):
        assert client.post(URL, {"original_file": epub_upload()}).status_code == 201

        response = client.post(URL, {"original_file": epub_upload()})

        assert response.status_code == 400

    def test_guest_cannot_upload(self):
        response = APIClient().post(URL, {"original_file": epub_upload()})

        assert response.status_code == 403


class TestDelete:
    def test_owner_deletes_own_book(self, client, user):
        book = make_book(user)

        assert client.delete(f"{URL}{book.id}/").status_code == 204
        assert not Book.objects.filter(id=book.id).exists()

    def test_user_cannot_delete_catalog_or_foreign_book(self, client):
        public = make_book()
        foreign = make_book(UserFactory.create())

        assert client.delete(f"{URL}{public.id}/").status_code == 403
        assert client.delete(f"{URL}{foreign.id}/").status_code == 404
        assert Book.objects.count() == 2

    def test_staff_deletes_catalog_book(self):
        book = make_book()
        admin = UserFactory.create(is_staff=True)

        assert auth_client(admin).delete(f"{URL}{book.id}/").status_code == 204

    @pytest.mark.django_db(transaction=True)
    def test_files_are_removed_with_account(self):
        owner = UserFactory.create()
        book = make_book(owner)
        path = book.original_file.name
        assert default_storage.exists(path)

        owner.delete()

        assert not default_storage.exists(path)


class TestGradedVersions:
    def url(self, book) -> str:
        return f"{URL}{book.id}/graded-versions/"

    def test_owner_requests_version_and_spends_a_conversion(self, client, user):
        book = make_book(user)

        response = client.post(self.url(book), {"language": "es", "level": "B1"})

        assert response.status_code == 201
        assert response.data["status"] == ConversionStatus.PENDING
        user.refresh_from_db()
        assert user.conversions_used == 1

    def test_same_request_twice_is_free_and_not_duplicated(self, client, user):
        book = make_book(user)
        client.post(self.url(book), {"language": "es", "level": "B1"})

        response = client.post(self.url(book), {"language": "es", "level": "B1"})

        assert response.status_code == 200
        assert book.graded_versions.count() == 1
        user.refresh_from_db()
        assert user.conversions_used == 1

    def test_failed_version_is_requeued_for_free(self, client, user):
        book = make_book(user)
        version = GradedVersion.objects.create(
            book=book,
            language="es",
            level="B1",
            status=ConversionStatus.FAILED,
        )

        response = client.post(self.url(book), {"language": "es", "level": "B1"})

        version.refresh_from_db()
        assert response.status_code == 201
        assert version.status == ConversionStatus.PENDING
        user.refresh_from_db()
        assert user.conversions_used == 0

    def test_limit_of_free_conversions(self, client, user, settings):
        settings.FREE_CONVERSIONS_LIMIT = 2
        book = make_book(user)
        client.post(self.url(book), {"language": "es", "level": "A1"})
        client.post(self.url(book), {"language": "es", "level": "A2"})

        response = client.post(self.url(book), {"language": "es", "level": "B1"})

        assert response.status_code == 403
        assert response.data["code"] == "conversion_limit_reached"
        assert book.graded_versions.count() == 2

    def test_deleting_book_does_not_refund_conversions(self, client, user, settings):
        settings.FREE_CONVERSIONS_LIMIT = 1
        book = make_book(user)
        client.post(self.url(book), {"language": "es", "level": "A1"})
        client.delete(f"{URL}{book.id}/")
        new_book = make_book(user, title="New")

        response = client.post(self.url(new_book), {"language": "es", "level": "A1"})

        assert response.status_code == 403

    def test_cannot_convert_catalog_or_foreign_book(self, client):
        public = make_book()
        foreign = make_book(UserFactory.create())

        assert (
            client.post(self.url(public), {"language": "es", "level": "A1"}).status_code
            == 403
        )
        assert (
            client.post(
                self.url(foreign),
                {"language": "es", "level": "A1"},
            ).status_code
            == 404
        )

    def test_invalid_level_is_400(self, client, user):
        response = client.post(
            self.url(make_book(user)),
            {"language": "es", "level": "Z9"},
        )

        assert response.status_code == 400

    def test_unfinished_catalog_versions_are_hidden_from_users(self, client):
        book = make_book()
        GradedVersion.objects.create(
            book=book,
            language="es",
            level="A1",
            status="pending",
        )
        done = GradedVersion.objects.create(
            book=book,
            language="es",
            level="A2",
            status="done",
        )

        versions = client.get(f"{URL}{book.id}/").data["graded_versions"]

        assert [v["id"] for v in versions] == [str(done.id)]

    def test_owner_deletes_version(self, client, user):
        version = GradedVersion.objects.create(
            book=make_book(user),
            language="es",
            level="A1",
        )

        assert client.delete(f"/api/graded-versions/{version.id}/").status_code == 204

    def test_server_fields_are_read_only(self, client, user):
        book = make_book(user)
        response = client.post(
            self.url(book),
            {"language": "es", "level": "A1", "status": "done", "progress": 100},
        )

        assert response.data["status"] == "pending"
        assert response.data["progress"] == 0


class TestReadingLists:
    def state_url(self, book) -> str:
        return f"{URL}{book.id}/reading-state/"

    def test_favorite_finished_and_currently_reading(self, client, user):
        reading = make_book()
        finished = make_book()
        favorite = make_book()

        client.patch(self.state_url(reading), {"progress": 0.3}, format="json")
        client.patch(self.state_url(finished), {"progress": 0.5}, format="json")
        client.patch(self.state_url(finished), {"is_finished": True}, format="json")
        client.patch(self.state_url(favorite), {"is_favorite": True}, format="json")

        assert ids(client.get(URL, {"list": "currently_reading"})) == {str(reading.id)}
        assert ids(client.get(URL, {"list": "finished"})) == {str(finished.id)}
        assert ids(client.get(URL, {"list": "favorites"})) == {str(favorite.id)}

        card = next(
            b for b in client.get(URL).data["results"] if b["id"] == str(reading.id)
        )
        assert card["reading_progress"] == 0.3

    def test_unfinish_and_unfavorite(self, client, user):
        book = make_book()
        client.patch(
            self.state_url(book),
            {"is_favorite": True, "is_finished": True},
            format="json",
        )

        response = client.patch(
            self.state_url(book),
            {"is_favorite": False, "is_finished": False},
            format="json",
        )

        assert response.data["is_favorite"] is False
        assert response.data["is_finished"] is False
        assert ReadingState.objects.get(user=user, book=book).finished_at is None

    def test_progress_is_kept_per_text(self, client, user):
        book = make_book()
        version = GradedVersion.objects.create(
            book=book,
            language="es",
            level="A1",
            status=ConversionStatus.DONE,
        )
        url = self.state_url(book)

        client.patch(url, {"progress": 0.4}, format="json")
        client.patch(url, {"progress": 0.1, "source": str(version.id)}, format="json")

        detail = client.get(f"{URL}{book.id}/").data
        assert detail["source_progress"] == {"original": 0.4, str(version.id): 0.1}
        # Card progress is the one of the text read last
        assert detail["reading_progress"] == 0.1

    def test_source_must_be_a_text_of_this_book(self, client, user):
        book = make_book()
        foreign = GradedVersion.objects.create(
            book=make_book(),
            language="es",
            level="A1",
            status=ConversionStatus.DONE,
        )

        for source in (str(foreign.id), "not-a-uuid"):
            response = client.patch(
                self.state_url(book),
                {"progress": 0.2, "source": source},
                format="json",
            )
            assert response.status_code == 400

    def test_progress_must_be_between_0_and_1(self, client):
        response = client.patch(
            self.state_url(make_book()),
            {"progress": 2},
            format="json",
        )

        assert response.status_code == 400

    def test_cannot_touch_foreign_private_book(self, client):
        foreign = make_book(UserFactory.create())

        response = client.patch(
            self.state_url(foreign),
            {"is_favorite": True},
            format="json",
        )

        assert response.status_code == 404


def test_read_epub_metadata():
    metadata = read_epub_metadata(epub_upload())

    assert metadata.title == "Pride and Prejudice"
    assert metadata.language == "en"
    assert metadata.cover is not None
    assert metadata.cover[1] == "png"


def test_simple_epub_metadata_without_cover():
    import io  # noqa: PLC0415

    metadata = read_epub_metadata(io.BytesIO(make_simple_epub()))

    assert metadata.title == "Test"
    assert metadata.cover is None
