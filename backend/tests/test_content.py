from unittest import mock

from sqlalchemy import select

from app import storage
from app.books.content import get_or_create_content
from app.books.content import parse_content
from app.books.content import schedule_content_parsing
from app.books.enums import ConversionStatus
from app.books.tasks import parse_book_content
from app.cli import main as cli
from app.config import settings
from app.models import BookContent
from app.models import BookTextBlock
from app.models import BookTextPage
from app.models import GradedVersion

from .conftest import create
from .conftest import make_book
from .epub_factory import PNG_BYTES
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml


def book_content(db, data: bytes | None = None, **kwargs) -> BookContent:
    book = make_book(data=data or make_simple_epub(), title="Test", **kwargs)
    content = get_or_create_content(db, db.merge(book))
    db.commit()
    return content


def blocks(db, content) -> list[BookTextBlock]:
    return list(
        db.scalars(
            select(BookTextBlock)
            .where(BookTextBlock.content_id == content.id)
            .order_by(BookTextBlock.index),
        ),
    )


def pages(db, content) -> list[BookTextPage]:
    return list(
        db.scalars(
            select(BookTextPage)
            .where(BookTextPage.content_id == content.id)
            .order_by(BookTextPage.number),
        ),
    )


class TestParseContent:
    def test_creates_blocks_toc_and_totals(self, db):
        content = parse_content(db, book_content(db))

        assert content.status == ConversionStatus.DONE
        assert content.error == ""
        assert content.total_blocks == 6
        found = blocks(db, content)
        assert [b.index for b in found] == list(range(6))
        assert content.total_length == sum(b.text_length for b in found)
        assert content.toc == [
            {"title": "Chapter One", "level": 1, "block_index": 1, "page": 1},
            {"title": "Chapter Two", "level": 1, "block_index": 4, "page": 1},
        ]
        assert content.parsed_at is not None
        assert len(content.source_hash) == 64

    def test_builds_pages_of_exactly_n_words(self, db, monkeypatch):
        monkeypatch.setattr(settings, "book_page_words", 2)
        content = parse_content(db, book_content(db))

        found = pages(db, content)
        assert content.total_pages == 3
        assert content.total_words == 6
        assert content.words_per_page == 2
        assert [page.word_count for page in found] == [2, 2, 2]
        assert found[0].html.startswith("<img ")
        assert found[0].html.endswith("<h1>Chapter One</h1><p>First paragraph.</p>")
        assert found[1].html == "<p>Second one.</p>"
        assert found[2].html == "<h1>Chapter Two</h1><p>Third paragraph.</p>"
        assert [entry["page"] for entry in content.toc] == [1, 3]

    def test_changed_page_size_rebuilds_pages(self, db, monkeypatch):
        monkeypatch.setattr(settings, "book_page_words", 2)
        content = parse_content(db, book_content(db))
        monkeypatch.setattr(settings, "book_page_words", 3)

        parse_content(db, content)

        assert content.words_per_page == 3
        assert content.total_pages == 2

    def test_previous_text_length_is_cumulative(self, db):
        content = parse_content(db, book_content(db))

        running = 0
        for block in blocks(db, content):
            assert block.previous_text_length == running
            running += block.text_length

    def test_image_is_stored_and_referenced(self, db):
        content = parse_content(db, book_content(db))

        image = blocks(db, content)[0]
        assert image.type == "image"
        assert image.clean_html.startswith('<img src="/media/books/')
        assert 'alt="Cover"' in image.clean_html
        name = image.clean_html.split('src="/media/')[1].split('"')[0]
        assert storage.exists(name)

    def test_reparsing_replaces_the_stored_images(self, db):
        content = parse_content(db, book_content(db))
        directory = f"books/{content.book_id}/content/{content.id}/images"
        assert storage.list_files(directory) == ["0-cover.png"]

        parse_content(db, content, force=True)

        assert storage.list_files(directory) == ["0-cover.png"]

    def test_repeated_image_is_stored_once_and_its_alt_is_escaped(self, db):
        image = '<img src="a.png" alt="&quot;A&quot; &lt;b&gt;"/>'
        epub = make_epub(
            [("a.xhtml", xhtml(f"<p>Text.</p>{image}{image}"))],
            images={"a.png": PNG_BYTES},
        )

        content = parse_content(db, book_content(db, epub))

        first, second = blocks(db, content)[1:]
        assert first.clean_html == second.clean_html
        assert first.clean_html.endswith('0-a.png" alt="&quot;A&quot; &lt;b&gt;">')
        assert first.text_length == 0

    def test_missing_file_marks_failed(self, db):
        content = book_content(db)
        storage.delete(content.source_file)

        parse_content(db, content)

        assert content.status == ConversionStatus.FAILED
        assert content.error == "No EPUB file is attached."

    def test_is_idempotent_and_skips_unchanged_file(self, db):
        content = book_content(db)
        parse_content(db, content)
        first_ids = [block.id for block in blocks(db, content)]

        with mock.patch("app.books.content.parse_epub") as parse_epub:
            parse_content(db, content)
        parse_epub.assert_not_called()

        parse_content(db, content, force=True)
        new_ids = [block.id for block in blocks(db, content)]
        assert len(new_ids) == len(first_ids)
        assert not set(new_ids) & set(first_ids)

    def test_invalid_file_marks_failed(self, db):
        content = parse_content(db, book_content(db, b"garbage"))

        assert content.status == ConversionStatus.FAILED
        assert "not a valid EPUB" in content.error
        assert blocks(db, content) == []

    def test_unexpected_error_marks_failed(self, db):
        content = book_content(db)
        with mock.patch("app.books.content.parse_epub", side_effect=RuntimeError("boom")):
            parse_content(db, content)

        assert content.status == ConversionStatus.FAILED
        assert content.error == "Unexpected error while parsing the EPUB."

    def test_failed_reparse_keeps_previous_blocks(self, db):
        content = parse_content(db, book_content(db))
        with mock.patch("app.books.content.parse_epub", side_effect=RuntimeError("boom")):
            parse_content(db, content, force=True)

        assert content.status == ConversionStatus.FAILED
        assert len(blocks(db, content)) == 6

    def test_graded_version_content(self, db):
        book = make_book(data=make_simple_epub())
        version = create(GradedVersion(book_id=book.id, language="en", level="A2"))
        version = db.merge(version)
        version.file = storage.save(
            f"books/{book.id}/graded/{version.id}/a2.epub",
            make_epub([("a.xhtml", xhtml("<p>Easy.</p>"))]),
        )
        db.commit()

        content = parse_content(db, get_or_create_content(db, version))

        assert content.graded_version_id == version.id
        assert content.owner_book.id == book.id
        assert [block.clean_html for block in blocks(db, content)] == ["<p>Easy.</p>"]


class TestScheduling:
    def test_schedules_task_after_commit(self, db, queued):
        book = db.merge(make_book(data=make_simple_epub()))
        schedule_content_parsing(db, book)
        assert queued.calls == []

        db.commit()

        content = db.scalar(select(BookContent).where(BookContent.book_id == book.id))
        assert content.status == ConversionStatus.PENDING
        assert queued.of("parse_book_content") == [((str(content.id),), {"force": False})]

    def test_rollback_drops_the_task(self, db, queued):
        book = db.merge(make_book(data=make_simple_epub()))
        schedule_content_parsing(db, book)

        db.rollback()

        assert queued.calls == []

    def test_no_file_no_task(self, db, queued):
        version = db.merge(
            create(GradedVersion(book_id=make_book().id, language="en", level="B1")),
        )
        schedule_content_parsing(db, version)
        db.commit()

        assert queued.calls == []
        assert db.scalar(select(BookContent)) is None

    def test_task_parses_and_handles_deleted_content(self, db):
        content = book_content(db)
        content_id = str(content.id)

        assert parse_book_content(content_id) == ConversionStatus.DONE
        db.delete(content)
        db.commit()
        assert parse_book_content(content_id) is None

    def test_cli_parse_texts_sync(self, db, capsys):
        make_book(data=make_simple_epub())

        assert cli(["parse-texts", "--sync"]) == 0

        assert "done" in capsys.readouterr().out
        assert db.scalar(select(BookContent)).status == ConversionStatus.DONE
