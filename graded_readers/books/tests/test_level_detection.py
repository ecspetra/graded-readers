from unittest import mock

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from graded_readers.books.content import get_or_create_content
from graded_readers.books.content import parse_content
from graded_readers.books.level_detection import detect_level
from graded_readers.books.levels import Level
from graded_readers.books.models import Book

from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

EASY = (
    "Tom has a red ball. He likes his ball. He plays with it every day. "
    "His mother is in the kitchen. She makes tea. Tom is happy. "
    "The dog runs to Tom. The dog wants the ball too. They play in the garden. "
) * 20

HARD = (
    "Notwithstanding the ostensibly benevolent intentions of the plenipotentiaries, "
    "the protracted negotiations engendered an insidious atmosphere of mutual "
    "recrimination, wherein every concession was scrutinised as a surreptitious "
    "stratagem, and the delegates, increasingly disillusioned by the obfuscatory "
    "rhetoric of their counterparts, contemplated the ignominious dissolution of "
    "the conference with a mixture of trepidation and unacknowledged relief. "
) * 10


class TestDetectLevel:
    def test_simple_text_is_a_low_level(self):
        assert detect_level(EASY, "en") in {Level.A1, Level.A2}

    def test_dense_literary_text_is_a_high_level(self):
        assert detect_level(HARD, "en") in {Level.C1, Level.C2}

    def test_too_little_text_is_not_judged(self):
        assert detect_level("Tom has a red ball.", "en") == ""


@pytest.mark.django_db
class TestLevelOnParse:
    def make_book(self, **kwargs) -> Book:
        return Book.objects.create(
            title="Test",
            language="en",
            original_file=SimpleUploadedFile("book.epub", make_simple_epub()),
            **kwargs,
        )

    def test_parsing_the_original_sets_the_level(self):
        epub = make_epub([("ch1.xhtml", xhtml(f"<p>{EASY}</p>"))])
        book = Book.objects.create(
            title="Easy",
            language="en",
            original_file=SimpleUploadedFile("book.epub", epub),
        )

        parse_content(get_or_create_content(book))

        book.refresh_from_db()
        assert book.level in {Level.A1, Level.A2}

    def test_level_set_by_hand_survives_reparsing_the_same_file(self):
        book = self.make_book()
        content = parse_content(get_or_create_content(book))
        Book.objects.filter(pk=book.pk).update(level=Level.B2)
        content.refresh_from_db()

        with mock.patch("graded_readers.books.content.detect_level") as detect:
            parse_content(content, force=True)

        detect.assert_not_called()
        book.refresh_from_db()
        assert book.level == Level.B2

    def test_already_parsed_book_without_level_gets_one(self):
        epub = make_epub([("ch1.xhtml", xhtml(f"<p>{EASY}</p>"))])
        book = Book.objects.create(
            title="Easy",
            language="en",
            original_file=SimpleUploadedFile("book.epub", epub),
        )
        content = parse_content(get_or_create_content(book))
        Book.objects.filter(pk=book.pk).update(level="")
        content.refresh_from_db()

        parse_content(content)

        book.refresh_from_db()
        assert book.level in {Level.A1, Level.A2}

    def test_detection_error_does_not_fail_parsing(self):
        book = self.make_book()
        with mock.patch(
            "graded_readers.books.content.detect_level",
            side_effect=RuntimeError,
        ):
            content = parse_content(get_or_create_content(book))

        assert content.status == "done"
        book.refresh_from_db()
        assert book.level == ""
