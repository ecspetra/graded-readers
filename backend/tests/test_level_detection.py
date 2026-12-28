from unittest import mock

from sqlalchemy import update

from app.books.content import get_or_create_content
from app.books.content import parse_content
from app.books.enums import Level
from app.books.level_detection import detect_level
from app.books.level_detection import text_metrics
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

# "The Hound of the Baskervilles", chapter I
NOVEL = (
    "Mr. Sherlock Holmes, who was usually very late in the mornings, save upon those not "
    "infrequent occasions when he was up all night, was seated at the breakfast table. I "
    "stood upon the hearthrug and picked up the stick which our visitor had left behind him "
    "the night before. It was a fine, thick piece of wood, bulbous-headed, of the sort "
    "which is known as a “Penang lawyer.” Just under the head was a broad silver band "
    "nearly an inch across. “To James Mortimer, M.R.C.S., from his friends of the C.C.H.,” "
    "was engraved upon it, with the date “1884.” It was just such a stick as the "
    "old-fashioned family practitioner used to carry—dignified, solid, and reassuring.\n"
    "“Well, Watson, what do you make of it?”\n"
    "Holmes was sitting with his back to me, and I had given him no sign of my occupation.\n"
    "“How did you know what I was doing? I believe you have eyes in the back of your head.”\n"
    "“I have, at least, a well-polished, silver-plated coffeepot in front of me,” said he. "
    "“But, tell me, Watson, what do you make of our visitor’s stick? Since we have been so "  # noqa: RUF001
    "unfortunate as to miss him and have no notion of his errand, this accidental souvenir "
    "becomes of importance. Let me hear you reconstruct the man by an examination of it.”\n"
    "“I think,” said I, following as far as I could the methods of my companion, “that Dr. "
    "Mortimer is a successful, elderly medical man, well-esteemed since those who know him "
    "give him this mark of their appreciation.”\n"
    "“Good!” said Holmes. “Excellent!”\n"
    "“I think also that the probability is in favour of his being a country practitioner "
    "who does a great deal of his visiting on foot.”\n"
    "“Why so?”\n"
    "“Because this stick, though originally a very handsome one has been so knocked about "
    "that I can hardly imagine a town practitioner carrying it. The thick-iron ferrule is "
    "worn down, so it is evident that he has done a great amount of walking with it.”"
)


class TestDetectLevel:
    def test_simple_text_is_a_low_level(self):
        assert detect_level(EASY, "en") in {Level.A1, Level.A2}

    def test_dense_literary_text_is_a_high_level(self):
        assert detect_level(HARD, "en") in {Level.C1, Level.C2}

    def test_unabridged_novel_is_above_intermediate(self):
        assert detect_level(NOVEL, "en") in {Level.B2, Level.C1}

    def test_length_does_not_change_the_difficulty(self):
        short = text_metrics(EASY, "en")
        long = text_metrics(EASY * 50, "en")

        assert long.words > 30_000
        assert long.avg_sentence_words == short.avg_sentence_words
        assert long.difficulty == short.difficulty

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

        with mock.patch("app.books.book_level.detect_level") as detect:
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
        with mock.patch("app.books.book_level.detect_level", side_effect=RuntimeError):
            book, content = self.parse(db, make_simple_epub())

        assert content.status == "done"
        assert reload(Book, book.id).level == ""
