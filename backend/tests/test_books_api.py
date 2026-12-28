import datetime
import io
from unittest import mock

import pytest
from sqlalchemy import func
from sqlalchemy import select

from app import storage
from app.books.enums import ConversionStatus
from app.books.epub_parser import read_epub_metadata
from app.config import settings
from app.db import SessionLocal
from app.models import Book
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User
from app.models import utcnow

from .conftest import ApiClient
from .conftest import create
from .conftest import make_book
from .conftest import make_user
from .conftest import reload
from .epub_factory import PNG_BYTES
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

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


def epub_bytes(metadata: str = METADATA) -> bytes:
    return make_epub(
        [("ch1.xhtml", xhtml("<p>Text.</p>"))],
        images={"cover.png": PNG_BYTES},
        metadata=metadata,
    )


def upload(client, data: bytes | None = None, name: str = "book.epub", **extra):
    return client.post(
        URL,
        files={"original_file": (name, data if data is not None else epub_bytes())},
        data=extra,
    )


def version(book: Book, **kwargs) -> GradedVersion:
    return create(GradedVersion(book_id=book.id, **kwargs))


def count(model, *where) -> int:
    with SessionLocal() as session:
        return session.scalar(select(func.count()).select_from(model).where(*where))


def ids(response) -> set[str]:
    return {book["id"] for book in response.json()["results"]}


class TestVisibility:
    def test_guest_sees_only_catalog(self, guest, user):
        public = make_book()
        make_book(user)

        response = guest.get(URL)

        assert response.status_code == 200
        assert ids(response) == {str(public.id)}

    def test_user_sees_catalog_and_own_books_in_their_sections(self, client, user):
        public = make_book()
        own = make_book(user)
        version(own, language="es", level="A1")
        foreign = make_book(make_user())

        assert ids(client.get(URL, params={"list": "public_library"})) == {str(public.id)}
        assert ids(client.get(URL, params={"list": "my_books"})) == {str(own.id)}
        assert client.get(f"{URL}{foreign.id}/").status_code == 404

    def test_unconverted_own_book_is_hidden_from_lists(self, client, user):
        uploaded = make_book(user)
        converting = make_book(user, title="Converting")
        version(converting, language="es", level="A1")
        client.patch(f"{URL}{uploaded.id}/reading-state/", json={"is_favorite": True})

        assert ids(client.get(URL, params={"list": "my_books"})) == {str(converting.id)}
        assert ids(client.get(URL, params={"list": "favorites"})) == set()
        # The book page itself still opens (the conversion flow needs it)
        assert client.get(f"{URL}{uploaded.id}/").status_code == 200

    def test_guest_gets_empty_personal_lists(self, guest):
        make_book()

        assert guest.get(URL, params={"list": "my_books"}).json()["count"] == 0

    def test_list_queries_do_not_grow_with_books(self, client, count_queries):
        for _ in range(5):
            version(make_book(), language="en", level="A1", status="done")

        with count_queries() as statements:
            response = client.get(URL)

        assert len(response.json()["results"]) == 5
        assert len(statements) <= 6

    @pytest.mark.parametrize("section", ["my_books", "favorites", "finished", "unknown"])
    def test_sections_a_guest_cannot_have_are_empty_pages(self, guest, section):
        make_book()

        response = guest.get(URL, params={"list": section, "page": 5})

        assert response.json() == {"count": 0, "next": None, "previous": None, "results": []}

    def test_sections_are_ordered_from_the_latest(self, client):
        first, second = make_book(title="First"), make_book(title="Second")
        for book in (second, first):
            url = f"{URL}{book.id}/reading-state/"
            client.patch(url, json={"progress": 0.1, "is_favorite": True})

        def titles(section: str) -> list[str]:
            books = client.get(URL, params={"list": section}).json()["results"]
            return [book["title"] for book in books]

        assert titles("public_library") == ["Second", "First"]
        assert titles("currently_reading") == ["First", "Second"]
        assert titles("favorites") == ["First", "Second"]

    def test_empty_page_loads_nothing_about_books(self, client, count_queries):
        with count_queries() as statements:
            client.get(URL, params={"list": "favorites"})

        assert not [s for s in statements if "graded_versions.level" in s]
        assert len(statements) <= 3

    def test_pagination(self, client):
        for number in range(3):
            make_book(title=f"Book {number}")

        first = client.get(URL, params={"page_size": 2}).json()
        second = client.get(URL, params={"page_size": 2, "page": 2}).json()

        assert first["count"] == 3
        assert first["next"] and first["previous"] is None
        assert len(second["results"]) == 1 and second["next"] is None
        assert client.get(URL, params={"page": 9}).status_code == 404


class TestFilters:
    def test_search_level_tag_and_language(self, client):
        a = make_book(title="Moby Dick", authors=["Herman Melville"], tags=["sea"])
        b = make_book(title="Dracula", language="fr")
        version(a, language="es", level="B1", status="done")
        version(b, language="es", level="A2", status="pending")

        assert ids(client.get(URL, params={"search": "melville"})) == {str(a.id)}
        assert ids(client.get(URL, params={"tag": "sea"})) == {str(a.id)}
        assert ids(client.get(URL, params={"level": "B1"})) == {str(a.id)}
        # A pending version doesn't count yet
        assert ids(client.get(URL, params={"level": "A2"})) == set()
        assert ids(client.get(URL, params={"language": "es"})) == {str(a.id)}
        assert ids(client.get(URL, params={"language": "fr"})) == {str(b.id)}

    def test_level_of_the_original_matches_too(self, client):
        book = make_book(language="en", level="B2")
        version(book, language="es", level="A2", status="done")
        make_book(language="en", level="C1")

        assert ids(client.get(URL, params={"level": "B2"})) == {str(book.id)}
        assert ids(client.get(URL, params={"level": "A2"})) == {str(book.id)}
        assert ids(client.get(URL, params={"level": "B1"})) == set()
        assert ids(client.get(URL, params={"language": "en", "level": "B2"})) == {str(book.id)}
        # B2 is the English original, the Spanish version is A2
        assert ids(client.get(URL, params={"language": "es", "level": "B2"})) == set()

    def test_book_with_many_matching_versions_is_listed_once(self, client):
        book = make_book()
        for level in ("A1", "A2", "B1"):
            version(book, language="en", level=level, status=ConversionStatus.DONE)
        client.patch(f"{URL}{book.id}/reading-state/", json={"is_favorite": True})

        for params in ({}, {"language": "en"}, {"level": "A2"}, {"list": "favorites"}):
            for list_params in (params, {**params, "list": "favorites"}):
                results = client.get(URL, params=list_params).json()["results"]
                assert [b["id"] for b in results] == [str(book.id)], list_params


class TestUpload:
    def test_fills_book_from_epub_and_owner_is_uploader(self, client, user, queued):
        other = make_user()

        response = upload(client, user=str(other.id), title="Hacked")

        assert response.status_code == 201, response.json()
        data = response.json()
        book = reload(Book, data["id"])
        assert book.user_id == user.id
        assert book.title == "Pride and Prejudice"
        assert book.authors == ["Jane Austen"]
        assert book.language == "en"
        assert book.isbn == "9780141439518"
        assert str(book.publish_date) == "1813-01-28"
        assert book.description == "A novel."
        assert book.cover and storage.exists(book.cover)
        assert data["cover"] == f"/media/{book.cover}"
        # The level is detected once the text is parsed (in Celery)
        assert data["level"] == ""
        assert data["text_status"] == "pending"
        # The EPUB has a cover: no lookup in public catalogs
        assert queued.names() == ["app.books.tasks.parse_book_content"]

    def test_genres_come_from_the_subjects_of_the_epub(self, client):
        epub = epub_bytes(
            "<dc:title>T</dc:title><dc:language>en</dc:language>"
            "<dc:subject>Pirates--Fiction</dc:subject><dc:subject>Sea stories</dc:subject>"
        )

        response = upload(client, epub)

        assert response.status_code == 201, response.json()
        assert response.json()["tags"] == ["adventure", "sea", "fiction"]

    def test_detail_shows_the_detected_level(self, client):
        book = make_book(level="B2")

        assert client.get(f"{URL}{book.id}/").json()["level"] == "B2"

    def test_rejects_non_epub_and_unsupported_language(self, client):
        assert upload(client, b"hello", name="book.txt").status_code == 400
        assert upload(client, b"not a zip").status_code == 400

        japanese = epub_bytes("<dc:title>T</dc:title><dc:language>ja</dc:language>")
        response = upload(client, japanese)
        assert response.status_code == 400
        assert "original_file" in response.json()
        assert count(Book) == 0

    def test_rejects_too_large_file(self, client):
        with mock.patch("app.books.services.MAX_EPUB_SIZE", 10):
            response = upload(client)

        assert response.status_code == 400
        assert response.json() == {"original_file": ["The EPUB file must not exceed 10 MB."]}

    def test_duplicate_isbn_is_400(self, client):
        assert upload(client).status_code == 201

        response = upload(client)

        assert response.status_code == 400
        assert response.json() == {"original_file": ["You have already uploaded this book."]}

    def test_guest_cannot_upload(self, guest):
        assert upload(guest).status_code == 403

    def test_csrf_header_is_required(self, user):
        client = ApiClient(user)
        del client.headers[settings.csrf_header_name]

        response = upload(client)

        assert response.status_code == 403
        assert "CSRF" in response.json()["detail"]


class TestDelete:
    def test_owner_deletes_own_book(self, client, user):
        book = make_book(user)

        assert client.delete(f"{URL}{book.id}/").status_code == 204
        assert reload(Book, book.id) is None
        assert not storage.exists(book.original_file)

    def test_user_cannot_delete_catalog_or_foreign_book(self, client):
        public = make_book()
        foreign = make_book(make_user())

        assert client.delete(f"{URL}{public.id}/").status_code == 403
        assert client.delete(f"{URL}{foreign.id}/").status_code == 404
        assert count(Book) == 2

    def test_staff_deletes_catalog_book(self):
        book = make_book()
        admin = make_user(is_staff=True)

        assert ApiClient(admin).delete(f"{URL}{book.id}/").status_code == 204

    def test_files_are_removed_with_account(self):
        owner = make_user()
        book = make_book(owner)
        assert storage.exists(book.original_file)

        assert ApiClient(owner).delete("/api/users/me/").status_code == 204

        assert not storage.exists(book.original_file)
        assert reload(User, owner.id) is None
        assert reload(Book, book.id) is None


class TestGradedVersions:
    def url(self, book) -> str:
        return f"{URL}{book.id}/graded-versions/"

    def request(self, client, book, level="B1", language="es", **extra):
        return client.post(self.url(book), json={"language": language, "level": level, **extra})

    def test_owner_requests_version_and_spends_a_conversion(self, client, user, queued):
        book = make_book(user)

        response = self.request(client, book)

        assert response.status_code == 201
        assert response.json()["status"] == ConversionStatus.PENDING
        assert reload(User, user.id).conversions_used == 1
        assert queued.of("convert_graded_version") == [((response.json()["id"],), {})]

    def test_same_request_twice_is_free_and_not_duplicated(self, client, user):
        book = make_book(user)
        self.request(client, book)

        response = self.request(client, book)

        assert response.status_code == 200
        assert count(GradedVersion, GradedVersion.book_id == book.id) == 1
        assert reload(User, user.id).conversions_used == 1

    def test_failed_version_is_requeued_for_free(self, client, user, queued):
        book = make_book(user)
        failed = version(book, language="es", level="B1", status=ConversionStatus.FAILED)

        response = self.request(client, book)

        assert response.status_code == 201
        assert reload(GradedVersion, failed.id).status == ConversionStatus.PENDING
        assert reload(User, user.id).conversions_used == 0
        assert queued.of("convert_graded_version") == [((str(failed.id),), {})]

    def test_limit_of_free_conversions(self, client, user, monkeypatch):
        monkeypatch.setattr(settings, "free_conversions_limit", 2)
        book = make_book(user)
        self.request(client, book, level="A1")
        self.request(client, book, level="A2")

        response = self.request(client, book, level="B1")

        assert response.status_code == 403
        assert response.json()["code"] == "conversion_limit_reached"
        assert count(GradedVersion, GradedVersion.book_id == book.id) == 2

    def test_daily_limit_is_shared_by_all_users(self, monkeypatch):
        monkeypatch.setattr(settings, "daily_conversions_limit", 10)
        monkeypatch.setattr(settings, "free_conversions_limit", 2)
        # 5 users x 2 conversions = the whole daily limit
        for _ in range(5):
            owner = make_user()
            book = make_book(owner)
            for level in ("A1", "A2"):
                assert self.request(ApiClient(owner), book, level=level).status_code == 201

        late = make_user()
        book = make_book(late)
        response = self.request(ApiClient(late), book, level="A1")

        assert response.status_code == 403
        assert response.json()["code"] == "daily_conversion_limit_reached"
        assert count(GradedVersion, GradedVersion.book_id == book.id) == 0
        # A refused request doesn't spend the user's own conversion
        assert reload(User, late.id).conversions_used == 0

    def test_daily_limit_counts_only_last_24_hours(self, client, user, monkeypatch):
        monkeypatch.setattr(settings, "daily_conversions_limit", 1)
        book = make_book(user)
        version(
            book,
            language="fr",
            level="A1",
            requested_at=utcnow() - datetime.timedelta(hours=25),
        )

        assert self.request(client, book, level="A1").status_code == 201

        response = self.request(client, book, level="A2")
        assert response.status_code == 403
        assert response.json()["code"] == "daily_conversion_limit_reached"

    def test_daily_limit_applies_to_retries_and_staff(self, client, user, monkeypatch):
        monkeypatch.setattr(settings, "daily_conversions_limit", 1)
        staff = make_user(is_staff=True)
        staff_book = make_book(staff)
        assert self.request(ApiClient(staff), staff_book, level="A1").status_code == 201
        assert self.request(ApiClient(staff), staff_book, level="A2").status_code == 403

        book = make_book(user)
        failed = version(book, language="es", level="B1", status=ConversionStatus.FAILED)
        response = self.request(client, book, level="B1")

        assert response.status_code == 403
        assert reload(GradedVersion, failed.id).status == ConversionStatus.FAILED

    def test_request_marks_requested_at(self, client, user):
        response = self.request(client, make_book(user), level="A1")

        assert reload(GradedVersion, response.json()["id"]).requested_at is not None

    def test_deleting_book_does_not_refund_conversions(self, client, user, monkeypatch):
        monkeypatch.setattr(settings, "free_conversions_limit", 1)
        book = make_book(user)
        self.request(client, book, level="A1")
        client.delete(f"{URL}{book.id}/")
        new_book = make_book(user, title="New")

        assert self.request(client, new_book, level="A1").status_code == 403

    def test_cannot_convert_catalog_or_foreign_book(self, client):
        public = make_book()
        foreign = make_book(make_user())

        assert self.request(client, public, level="A1").status_code == 403
        assert self.request(client, foreign, level="A1").status_code == 404

    def test_invalid_level_is_400(self, client, user):
        response = self.request(client, make_book(user), level="Z9")

        assert response.status_code == 400
        assert response.json() == {"level": ['"Z9" is not a valid choice.']}

    def test_unfinished_catalog_versions_are_hidden_from_users(self, client):
        book = make_book()
        version(book, language="es", level="A1", status="pending")
        done = version(book, language="es", level="A2", status="done")

        versions = client.get(f"{URL}{book.id}/").json()["graded_versions"]

        assert [v["id"] for v in versions] == [str(done.id)]

    def test_version_polling_and_delete(self, client, user):
        pending = version(make_book(user), language="es", level="A1")

        polled = client.get(f"/api/graded-versions/{pending.id}/")
        assert polled.status_code == 200
        assert polled.json()["status"] == "pending"
        assert client.delete(f"/api/graded-versions/{pending.id}/").status_code == 204
        assert reload(GradedVersion, pending.id) is None

    def test_server_fields_are_read_only(self, client, user):
        response = self.request(client, make_book(user), level="A1", status="done", progress=100)

        assert response.json()["status"] == "pending"
        assert response.json()["progress"] == 0


class TestReadingLists:
    def state_url(self, book) -> str:
        return f"{URL}{book.id}/reading-state/"

    def test_favorite_finished_and_currently_reading(self, client):
        reading = make_book()
        finished = make_book()
        favorite = make_book()

        client.patch(self.state_url(reading), json={"progress": 0.3})
        client.patch(self.state_url(finished), json={"progress": 0.5})
        client.patch(self.state_url(finished), json={"is_finished": True})
        client.patch(self.state_url(favorite), json={"is_favorite": True})

        assert ids(client.get(URL, params={"list": "currently_reading"})) == {str(reading.id)}
        assert ids(client.get(URL, params={"list": "finished"})) == {str(finished.id)}
        assert ids(client.get(URL, params={"list": "favorites"})) == {str(favorite.id)}

        card = next(b for b in client.get(URL).json()["results"] if b["id"] == str(reading.id))
        assert card["reading_progress"] == 0.3

        me = client.get("/api/users/me/").json()
        assert me["books_finished"] == 1

    def test_unfinish_and_unfavorite(self, client, user):
        book = make_book()
        client.patch(self.state_url(book), json={"is_favorite": True, "is_finished": True})

        response = client.patch(
            self.state_url(book),
            json={"is_favorite": False, "is_finished": False},
        )

        assert response.json()["is_favorite"] is False
        assert response.json()["is_finished"] is False
        with SessionLocal() as session:
            state = session.scalar(
                select(ReadingState).where(
                    ReadingState.user_id == user.id,
                    ReadingState.book_id == book.id,
                ),
            )
        assert state.finished_at is None

    def test_progress_is_kept_per_text(self, client):
        book = make_book()
        done = version(book, language="es", level="A1", status=ConversionStatus.DONE)
        url = self.state_url(book)

        client.patch(url, json={"progress": 0.4})
        client.patch(url, json={"progress": 0.1, "source": str(done.id)})

        detail = client.get(f"{URL}{book.id}/").json()
        assert detail["source_progress"] == {"original": 0.4, str(done.id): 0.1}
        # Card progress is the one of the text read last
        assert detail["reading_progress"] == 0.1

    def test_source_must_be_a_text_of_this_book(self, client):
        book = make_book()
        foreign = version(make_book(), language="es", level="A1", status=ConversionStatus.DONE)

        for source in (str(foreign.id), "not-a-uuid"):
            response = client.patch(
                self.state_url(book),
                json={"progress": 0.2, "source": source},
            )
            assert response.status_code == 400

    def test_progress_must_be_between_0_and_1(self, client):
        response = client.patch(self.state_url(make_book()), json={"progress": 2})

        assert response.status_code == 400
        assert "progress" in response.json()

    @pytest.mark.parametrize(
        ("value", "expected"),
        [("true", True), ("True", True), ("1", True), (1, True), ("0", False), (0, False)],
    )
    def test_booleans_may_be_sent_as_text_or_numbers(self, client, value, expected):
        response = client.patch(self.state_url(make_book()), json={"is_favorite": value})

        assert response.json()["is_favorite"] is expected

    def test_all_invalid_fields_are_reported_together(self, client):
        response = client.patch(
            self.state_url(make_book()),
            json={"is_favorite": "yes", "is_finished": [], "progress": None, "source": "x"},
        )

        assert response.status_code == 400
        assert response.json() == {
            "is_favorite": ["Must be a valid boolean."],
            "is_finished": ["Must be a valid boolean."],
            "progress": ["A valid number is required."],
        }

    @pytest.mark.parametrize(
        ("body", "errors"),
        [
            ({"progress": -1}, {"progress": ["Ensure this value is greater than or equal to 0."]}),
            ({"progress": 1.5}, {"progress": ["Ensure this value is less than or equal to 1."]}),
            ({"source": "original"}, {"progress": ["Required with source."]}),
            ({"source": "x"}, {"source": ["Unknown text of this book."]}),
        ],
    )
    def test_invalid_progress_and_source(self, client, body, errors):
        response = client.patch(self.state_url(make_book()), json=body)

        assert response.status_code == 400
        assert response.json() == errors

    def test_cannot_touch_foreign_private_book(self, client):
        foreign = make_book(make_user())

        response = client.patch(self.state_url(foreign), json={"is_favorite": True})

        assert response.status_code == 404

    def test_guest_cannot_change_reading_state(self, guest):
        response = guest.patch(self.state_url(make_book()), json={"is_favorite": True})

        assert response.status_code == 403


def test_read_epub_metadata():
    metadata = read_epub_metadata(io.BytesIO(epub_bytes()))

    assert metadata.title == "Pride and Prejudice"
    assert metadata.language == "en"
    assert metadata.cover is not None
    assert metadata.cover[1] == "png"


def test_simple_epub_metadata_without_cover():
    metadata = read_epub_metadata(io.BytesIO(make_simple_epub()))

    assert metadata.title == "Test"
    assert metadata.cover is None
