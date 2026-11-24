from unittest import mock

from sqlalchemy import update

from app.books.content import get_or_create_content
from app.books.content import parse_content
from app.books.enums import Level
from app.books.level_detection import detect_level
from app.models import Book

from .conftest import make_book
from .conftest import reload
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


class TestLevelOnParse:
    def parse(self, db, data: bytes, **kwargs):
        book = make_book(data=data, title="Test", **kwargs)
        content = get_or_create_content(db, db.merge(book))
        db.commit()
        return book, parse_content(db, content)

    def easy_epub(self) -> bytes:
        return make_epub([("ch1.xhtml", xhtml(f"<p>{EASY}</p>"))])

    def test_parsing_the_original_sets_the_level(self, db):
        book, _ = self.parse(db, self.easy_epub())

        assert reload(Book, book.id).level in {Level.A1, Level.A2}

    def test_level_set_by_hand_survives_reparsing_the_same_file(self, db):
        book, content = self.parse(db, make_simple_epub())
        db.execute(update(Book).where(Book.id == book.id).values(level=Level.B2))
        db.commit()
        db.expire_all()

        with mock.patch("app.books.content.detect_level") as detect:
            parse_content(db, content, force=True)

        detect.assert_not_called()
        assert reload(Book, book.id).level == Level.B2

    def test_already_parsed_book_without_level_gets_one(self, db):
        book, content = self.parse(db, self.easy_epub())
        db.execute(update(Book).where(Book.id == book.id).values(level=""))
        db.commit()
        db.expire_all()

        parse_content(db, content)

        assert reload(Book, book.id).level in {Level.A1, Level.A2}

    def test_detection_error_does_not_fail_parsing(self, db):
        with mock.patch("app.books.content.detect_level", side_effect=RuntimeError):
            book, content = self.parse(db, make_simple_epub())

        assert content.status == "done"
        assert reload(Book, book.id).level == ""
