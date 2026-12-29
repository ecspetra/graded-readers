import json
import re
from unittest import mock

import pytest
import requests

from app.books.enums import ConversionStatus
from app.config import settings
from app.models import Book
from app.models import GradedVersion
from app.seo import shell

from .conftest import ApiClient
from .conftest import create
from .conftest import make_book
from .conftest import make_user

SITE = "https://readers.example"
INDEX_HTML = (
    "<html><head><title>Graded Readers</title></head>"
    '<body><div id="root"></div><script src="/assets/index-1.js"></script></body></html>'
)


@pytest.fixture(autouse=True)
def _site(monkeypatch) -> None:
    monkeypatch.setattr(settings, "frontend_url", SITE)
    monkeypatch.setattr("app.seo.router.load_shell", lambda: INDEX_HTML)


def add_version(book: Book, level: str, status: str = ConversionStatus.DONE) -> GradedVersion:
    return create(GradedVersion(book_id=book.id, language="en", level=level, status=status))


def structured_data(html: str) -> dict[str, dict]:
    scripts = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html)
    return {item["@type"]: item for item in map(json.loads, scripts)}


def assert_not_indexed(response, status_code: int) -> None:
    assert response.status_code == status_code
    assert '<meta name="robots" content="noindex" />' in response.text
    assert "canonical" not in response.text
    assert '<div id="root"></div>' in response.text


class TestBookPage:
    def test_has_metadata_and_content(self, guest):
        book = make_book(
            title="Dracula",
            authors=["Bram Stoker"],
            description="A count " + "travels " * 50,
            level="B2",
            tags=["horror"],
            cover="books/1/cover.jpg",
        )
        add_version(book, "A2")
        add_version(book, "B1", ConversionStatus.PROCESSING)

        response = guest.get(f"/books/{book.id}?list=public_library")

        assert response.status_code == 200
        html = response.text
        assert html.count("<title>") == 1
        assert "<title>Dracula by Bram Stoker | Graded Readers</title>" in html
        assert f'<link rel="canonical" href="{SITE}/books/{book.id}" />' in html
        assert f'property="og:image" content="{SITE}/media/books/1/cover.jpg"' in html
        description = re.search(r'name="description" content="(.*?)"', html)[1]
        assert description.startswith("A count travels")
        assert len(description) <= 160
        assert "Level of the original: B2 · Upper-intermediate" in html
        assert "English, A2 · Elementary" in html
        assert "English, B1" not in html
        assert '<script src="/assets/index-1.js">' in html

    def test_describes_the_book_and_its_versions_as_structured_data(self, guest):
        book = make_book(title="Dracula", authors=["Bram Stoker"], level="B2")
        add_version(book, "A2")

        items = structured_data(guest.get(f"/books/{book.id}").text)

        assert items["Book"]["name"] == "Dracula"
        assert items["Book"]["educationalLevel"] == "CEFR B2"
        assert [work["educationalLevel"] for work in items["Book"]["workExample"]] == ["CEFR A2"]
        assert [crumb["name"] for crumb in items["BreadcrumbList"]["itemListElement"]] == [
            "Graded Readers",
            "Public Library",
            "Dracula",
        ]

    def test_escapes_text_of_the_book(self, guest):
        attack = '</script><script>alert("1")</script>'
        book = make_book(title=attack, description=attack, authors=[attack], tags=[attack[:30]])

        html = guest.get(f"/books/{book.id}").text

        assert "<script>alert" not in html
        assert structured_data(html)["Book"]["name"] == attack

    def test_book_without_details(self, guest):
        response = guest.get(f"/books/{make_book(title='Untitled').id}")

        assert response.status_code == 200
        assert "Read Untitled at your language level." in response.text

    def test_uploaded_book_is_hidden_from_others(self, guest, user):
        book = make_book(user, title="Secret diary")

        for client in (guest, ApiClient(make_user())):
            response = client.get(f"/books/{book.id}")
            assert_not_indexed(response, 404)
            assert "Secret diary" not in response.text

    def test_owner_gets_an_empty_page_for_an_uploaded_book(self, client, user):
        book = make_book(user, title="Secret diary")

        response = client.get(f"/books/{book.id}")

        assert_not_indexed(response, 200)
        assert "Secret diary" not in response.text

    @pytest.mark.parametrize("book_id", ["nope", "7230d1c7-0d69-4c2a-9b86-f991d159751d"])
    def test_missing_book(self, guest, book_id):
        assert_not_indexed(guest.get(f"/books/{book_id}"), 404)


class TestLibraryPage:
    def test_lists_catalog_books_in_pages(self, guest, user):
        books = [make_book(title=f"Book {number}") for number in range(13)]
        make_book(user, title="Secret diary")

        first = guest.get("/books").text
        second = guest.get("/books?page=2").text

        assert f'href="/books/{books[-1].id}"' in first
        assert f'href="/books/{books[0].id}"' not in first
        assert '<a href="/books?page=2">Next page</a>' in first
        assert f'href="/books/{books[0].id}"' in second
        assert '<a href="/books">Previous page</a>' in second
        assert "Next page" not in second
        assert f'<link rel="canonical" href="{SITE}/books?page=2" />' in second
        assert "Secret diary" not in first + second

    @pytest.mark.parametrize("page", ["0", "2", "last", "x"])
    def test_missing_page(self, guest, page):
        assert_not_indexed(guest.get(f"/books?page={page}"), 404)

    def test_personal_list_is_not_indexed(self, client):
        assert_not_indexed(client.get("/books?list=favorites"), 200)

    def test_public_library_list_has_the_address_without_parameters(self, guest):
        html = guest.get("/books?list=public_library").text

        assert f'<link rel="canonical" href="{SITE}/books" />' in html


class TestLevelPage:
    def test_lists_originals_and_finished_versions(self, guest):
        original = make_book(title="Original", level="A2")
        adapted = make_book(title="Adapted", level="C1")
        add_version(adapted, "A2")
        unfinished = make_book(title="Unfinished", level="C1")
        add_version(unfinished, "A2", ConversionStatus.PENDING)

        response = guest.get("/books/english/a2")

        assert response.status_code == 200
        assert "<h1>English books for level A2</h1>" in response.text
        assert str(original.id) in response.text
        assert str(adapted.id) in response.text
        assert str(unfinished.id) not in response.text

    @pytest.mark.parametrize("path", ["english/b1", "klingon/a2", "english/z9", "English/A2"])
    def test_missing_level(self, guest, path):
        make_book(level="A2")

        assert_not_indexed(guest.get(f"/books/{path}"), 404)


class TestCatalogLevels:
    def test_only_levels_of_catalog_books(self, guest, user):
        book = make_book(level="C1")
        add_version(book, "A2")
        add_version(book, "B1", ConversionStatus.FAILED)
        make_book(language="de")
        make_book(user, level="B2")

        response = guest.get("/api/catalog/levels/")

        assert response.json() == [
            {"language": "en", "level": "A2"},
            {"language": "en", "level": "C1"},
        ]


class TestOtherPages:
    def test_home(self, guest):
        book = make_book(level="A2")

        html = guest.get("/").text

        assert f'<link rel="canonical" href="{SITE}/" />' in html
        assert f'href="/books/{book.id}"' in html
        assert 'href="/books/english/a2"' in html
        assert "WebSite" in structured_data(html)

    def test_about_has_the_same_text_as_the_api(self, guest):
        html = guest.get("/about").text
        about = guest.get("/api/about/").json()

        assert about["intro"] in html
        for section in about["sections"]:
            assert section["title"] in html
            assert section["intro"] in html
            assert all(point["title"] in html for point in section["points"])
            assert all(point["text"] in html for point in section["points"])

    @pytest.mark.parametrize("path", ["/", "/about", "/books", "/robots.txt", "/sitemap.xml"])
    def test_answers_head_requests(self, guest, path):
        assert guest.head(path).status_code == 200


class TestCrawlerFiles:
    def test_sitemap_lists_public_pages_only(self, guest, user):
        book = make_book(level="A2")
        version = add_version(book, "A1")
        uploaded = make_book(user, level="C2")

        response = guest.get("/sitemap.xml")

        assert response.headers["content-type"] == "application/xml"
        locations = re.findall(r"<loc>(.*?)</loc>", response.text)
        assert locations == [
            f"{SITE}/",
            f"{SITE}/about",
            f"{SITE}/books",
            f"{SITE}/books/english/a1",
            f"{SITE}/books/english/a2",
            f"{SITE}/books/{book.id}",
        ]
        assert str(uploaded.id) not in response.text
        assert version.updated_at.isoformat(timespec="seconds") in response.text

    def test_robots_links_the_sitemap(self, guest):
        assert f"Sitemap: {SITE}/sitemap.xml" in guest.get("/robots.txt").text

    def test_llms_links_the_main_pages(self, guest):
        make_book(level="A2")

        text = guest.get("/llms.txt").text

        assert f"[Public Library]({SITE}/books)" in text
        assert f"[English A2]({SITE}/books/english/a2)" in text


class TestShell:
    def test_loads_index_html_of_the_frontend(self):
        response = requests.Response()
        response.status_code = 200
        response._content = "<title>é</title>".encode()

        with mock.patch.object(shell.requests, "get", return_value=response) as get:
            assert shell.load_shell() == "<title>é</title>"

        assert get.call_args.args == ("http://frontend/index.html",)

    def test_changed_index_html_is_an_error(self):
        with pytest.raises(ValueError, match="index"):
            shell.fill_shell("<html></html>", head="", content="")
