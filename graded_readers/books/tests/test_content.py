# ruff: noqa: PLR2004 - expected values in assertions
from unittest import mock

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command

from graded_readers.books.content import get_or_create_content
from graded_readers.books.content import parse_content
from graded_readers.books.content import schedule_content_parsing
from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.models import Book
from graded_readers.books.models import BookContent
from graded_readers.books.models import GradedVersion
from graded_readers.books.tasks import parse_book_content

from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

pytestmark = pytest.mark.django_db


def make_book(data: bytes | None = None, **kwargs) -> Book:
    return Book.objects.create(
        title="Test",
        language="en",
        original_file=SimpleUploadedFile("book.epub", data or make_simple_epub()),
        **kwargs,
    )


class TestParseContent:
    def test_creates_blocks_toc_and_totals(self):
        content = parse_content(get_or_create_content(make_book()))

        assert content.status == ConversionStatus.DONE
        assert content.error == ""
        assert content.total_blocks == 6
        blocks = list(content.blocks.all())
        assert [b.index for b in blocks] == list(range(6))
        assert content.total_length == sum(b.text_length for b in blocks)
        assert content.toc == [
            {"title": "Chapter One", "level": 1, "block_index": 1, "page": 1},
            {"title": "Chapter Two", "level": 1, "block_index": 4, "page": 1},
        ]
        assert content.parsed_at is not None
        assert len(content.source_hash) == 64

    def test_builds_pages_of_exactly_n_words(self, settings):
        settings.BOOK_PAGE_WORDS = 2
        content = parse_content(get_or_create_content(make_book()))

        pages = list(content.pages.all())
        assert content.total_pages == 3
        assert content.total_words == 6
        assert content.words_per_page == 2
        assert [page.word_count for page in pages] == [2, 2, 2]
        assert pages[0].html.startswith("<img ")
        assert pages[0].html.endswith("<h1>Chapter One</h1><p>First paragraph.</p>")
        assert pages[1].html == "<p>Second one.</p>"
        assert pages[2].html == "<h1>Chapter Two</h1><p>Third paragraph.</p>"
        assert [entry["page"] for entry in content.toc] == [1, 3]

    def test_changed_page_size_rebuilds_pages(self, settings):
        settings.BOOK_PAGE_WORDS = 2
        content = parse_content(get_or_create_content(make_book()))
        settings.BOOK_PAGE_WORDS = 3

        parse_content(content)

        assert content.words_per_page == 3
        assert content.total_pages == 2

    def test_previous_text_length_is_cumulative(self):
        content = parse_content(get_or_create_content(make_book()))

        running = 0
        for block in content.blocks.all():
            assert block.previous_text_length == running
            running += block.text_length

    def test_image_is_stored_and_referenced(self):
        content = parse_content(get_or_create_content(make_book()))

        image = content.blocks.get(index=0)
        assert image.type == "image"
        assert image.clean_html.startswith('<img src="http://media.testserver/books/')
        assert 'alt="Cover"' in image.clean_html

    def test_is_idempotent_and_skips_unchanged_file(self):
        content = get_or_create_content(make_book())
        parse_content(content)
        first_ids = list(content.blocks.values_list("id", flat=True))

        with mock.patch("graded_readers.books.content.parse_epub") as parse_epub:
            parse_content(content)
        parse_epub.assert_not_called()

        parse_content(content, force=True)
        assert content.blocks.count() == len(first_ids)
        assert not content.blocks.filter(id__in=first_ids).exists()

    def test_invalid_file_marks_failed(self):
        content = parse_content(get_or_create_content(make_book(b"garbage")))

        assert content.status == ConversionStatus.FAILED
        assert "not a valid EPUB" in content.error
        assert content.blocks.count() == 0

    def test_unexpected_error_marks_failed(self):
        content = get_or_create_content(make_book())
        with mock.patch(
            "graded_readers.books.content.parse_epub",
            side_effect=RuntimeError("boom"),
        ):
            parse_content(content)

        assert content.status == ConversionStatus.FAILED
        assert content.error == "Unexpected error while parsing the EPUB."

    def test_failed_reparse_keeps_previous_blocks(self):
        content = parse_content(get_or_create_content(make_book()))
        with mock.patch(
            "graded_readers.books.content.parse_epub",
            side_effect=RuntimeError("boom"),
        ):
            parse_content(content, force=True)

        assert content.status == ConversionStatus.FAILED
        assert content.blocks.count() == 6

    def test_graded_version_content(self):
        book = make_book()
        version = GradedVersion.objects.create(
            book=book,
            language="en",
            level="A2",
            file=SimpleUploadedFile(
                "a2.epub",
                make_epub([("a.xhtml", xhtml("<p>Easy.</p>"))]),
            ),
        )
        content = parse_content(get_or_create_content(version))

        assert content.graded_version == version
        assert content.owner_book == book
        assert list(content.blocks.values_list("clean_html", flat=True)) == [
            "<p>Easy.</p>",
        ]


class TestScheduling:
    def test_schedules_task_on_commit(self, django_capture_on_commit_callbacks):
        book = make_book()
        with (
            mock.patch("graded_readers.books.tasks.parse_book_content.delay") as delay,
            django_capture_on_commit_callbacks(execute=True),
        ):
            schedule_content_parsing(book)

        content = BookContent.objects.get(book=book)
        assert content.status == ConversionStatus.PENDING
        delay.assert_called_once_with(str(content.id), force=False)

    def test_no_file_no_task(self, django_capture_on_commit_callbacks):
        version = GradedVersion.objects.create(
            book=make_book(),
            language="en",
            level="B1",
        )
        with django_capture_on_commit_callbacks() as callbacks:
            schedule_content_parsing(version)

        assert callbacks == []
        assert not BookContent.objects.filter(graded_version=version).exists()

    def test_task_parses_and_handles_deleted_content(self):
        content = get_or_create_content(make_book())
        content_id = str(content.id)

        assert parse_book_content(content_id) == ConversionStatus.DONE
        content.delete()
        assert parse_book_content(content_id) is None

    def test_management_command_sync(self, capsys):
        make_book()
        call_command("parse_book_texts", "--sync")

        assert "Done" in capsys.readouterr().out
        assert BookContent.objects.get().status == ConversionStatus.DONE
