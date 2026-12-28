import hashlib
from pathlib import Path

import pytest
from sqlalchemy import select
from sqlalchemy import update

from app.books.enums import ConversionStatus
from app.cli import main
from app.config import settings
from app.models import Book
from app.models import BookContent
from app.models import GradedVersion

from .conftest import make_book
from .conftest import make_user
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml
from .test_level_detection import NOVEL

TIME_MACHINE = make_epub(
    [("ch1.xhtml", xhtml("<p>The Time Traveller smiled.</p>"))],
    metadata="<dc:title>The Time Machine</dc:title><dc:creator>H. G. Wells</dc:creator>"
    "<dc:language>en-GB</dc:language>",
)


@pytest.fixture(autouse=True)
def _conversions_allowed(monkeypatch):
    monkeypatch.setattr(settings, "openai_api_key", "sk-test")
    monkeypatch.setattr(settings, "daily_conversions_limit", 10)
    make_user(is_staff=True)


def versions(db) -> list[tuple[str, str, str]]:
    return [
        (version.language, version.level, version.status)
        for version in db.scalars(select(GradedVersion).order_by(GradedVersion.level))
    ]


class TestImportBook:
    @pytest.fixture
    def path(self, tmp_path) -> str:
        path = tmp_path / "book.epub"
        path.write_bytes(make_simple_epub())
        return str(path)

    def test_adds_only_the_original_by_default(self, db, path):
        assert main(["import-book", path]) == 0

        assert db.scalars(select(Book)).one().user_id is None
        assert versions(db) == []

    def test_queues_the_requested_levels(self, db, queued, path):
        assert main(["import-book", path, "--levels", "a2", "B1"]) == 0

        assert versions(db) == [("en", "A2", "pending"), ("en", "B1", "pending")]
        assert len(queued.of("parse_book_content")) == 1
        assert len(queued.of("convert_graded_version")) == 2

    def test_skips_levels_not_easier_than_a_new_original(self, db, tmp_path, capsys):
        # The worker has not detected the level of the book yet
        path = tmp_path / "novel.epub"
        path.write_bytes(make_epub([("ch1.xhtml", xhtml(f"<p>{NOVEL}</p>"))]))

        assert main(["import-book", str(path), "--levels", "A2", "B1", "B2", "C1"]) == 0

        assert versions(db) == [("en", "A2", "pending"), ("en", "B1", "pending")]
        output = capsys.readouterr().out
        assert "B2: skipped, the original is B2" in output
        assert "C1: skipped, the original is B2" in output

    def test_nothing_is_imported_if_levels_cannot_be_made(self, db, monkeypatch, path):
        monkeypatch.setattr(settings, "openai_api_key", "")

        assert main(["import-book", path, "--levels", "A2"]) == 1

        assert db.scalars(select(Book)).all() == []

    def test_running_again_adds_no_duplicates(self, db, queued, path, capsys):
        main(["import-book", path, "--levels", "A2", "B1"])
        db.execute(
            update(GradedVersion)
            .where(GradedVersion.level == "B1")
            .values(status=ConversionStatus.FAILED),
        )
        db.commit()

        assert main(["import-book", path, "--levels", "A2", "B1", "C1"]) == 0

        assert len(db.scalars(select(Book)).all()) == 1
        assert versions(db) == [("en", level, "pending") for level in ("A2", "B1", "C1")]
        # A2 once, B1 again after its failure, C1 new
        assert len(queued.of("convert_graded_version")) == 4
        assert "Already in the catalog" in capsys.readouterr().out

    def test_new_edition_of_the_same_title_is_a_duplicate(self, db, tmp_path):
        make_book(title="THE TIME  MACHINE", authors=["H. G. Wells"])
        path = tmp_path / "book.epub"
        path.write_bytes(TIME_MACHINE)

        assert main(["import-book", str(path)]) == 0

        assert len(db.scalars(select(Book)).all()) == 1

    def test_same_title_by_another_author_is_imported(self, db, tmp_path):
        make_book(title="The Time Machine", authors=["Someone Else"])
        path = tmp_path / "book.epub"
        path.write_bytes(TIME_MACHINE)

        assert main(["import-book", str(path)]) == 0

        assert len(db.scalars(select(Book)).all()) == 2

    def test_same_file_is_found_after_its_title_was_edited(self, db, path):
        main(["import-book", path])
        file_hash = hashlib.sha256(Path(path).read_bytes()).hexdigest()
        db.execute(update(Book).values(title="Edited in the admin"))
        db.execute(update(BookContent).values(source_hash=file_hash))
        db.commit()

        assert main(["import-book", path]) == 0

        assert len(db.scalars(select(Book)).all()) == 1

    def test_private_copy_of_a_user_is_not_a_duplicate(self, db, user, path):
        assert main(["import-book", path, "--owner", user.email]) == 0
        assert main(["import-book", path]) == 0

        assert len(db.scalars(select(Book)).all()) == 2


class TestConvertBook:
    def test_queues_every_level_once(self, db, queued, capsys):
        make_book(title="The Hound of the Baskervilles", level="B2")

        assert main(["convert-book", "baskervilles", "--levels", "a2", "B1", "A2", "B2"]) == 0

        assert versions(db) == [("en", "A2", "pending"), ("en", "B1", "pending")]
        assert len(queued.of("convert_graded_version")) == 2
        assert "B2: skipped" in capsys.readouterr().out

    def test_translation_keeps_the_level_of_the_original(self, db):
        make_book(title="Dracula", level="B2")

        assert main(["convert-book", "Dracula", "--levels", "B2", "--language", "es"]) == 0

        assert versions(db) == [("es", "B2", "pending")]

    def test_translation_is_not_harder_than_the_original(self, db):
        make_book(title="Dracula", level="B2")

        assert main(["convert-book", "Dracula", "--levels", "C1", "--language", "es"]) == 0

        assert versions(db) == []

    def test_unreadable_book_is_not_converted(self, db, capsys):
        make_book(title="Dracula", data=b"not an epub")

        assert main(["convert-book", "Dracula", "--levels", "A2"]) == 1

        assert versions(db) == []
        assert "Can't read" in capsys.readouterr().err

    def test_only_failed_versions_are_queued_again(self, db, queued, capsys):
        make_book(title="Dracula", level="C1")
        command = ["convert-book", "Dracula", "--levels", "A2"]
        main(command)

        main(command)
        assert len(queued.of("convert_graded_version")) == 1
        assert "already pending" in capsys.readouterr().out

        db.execute(update(GradedVersion).values(status=ConversionStatus.FAILED))
        db.commit()
        main(command)
        assert len(queued.of("convert_graded_version")) == 2
        assert versions(db) == [("en", "A2", "pending")]

    def test_plain_apostrophe_finds_a_typographic_one(self, db):
        make_book(title="Alice\u2019s Adventures", level="C1")

        assert main(["convert-book", "Alice's", "--levels", "A2"]) == 0

        assert len(versions(db)) == 1

    def test_title_must_match_one_catalog_book(self, db, user, capsys):
        make_book(title="Emma", level="C1")
        make_book(title="Emma and Other Stories", level="C1")
        make_book(user, title="Private", level="C1")

        assert main(["convert-book", "Emm", "--levels", "A2"]) == 1
        assert "Emma and Other Stories" in capsys.readouterr().err
        assert main(["convert-book", "Private", "--levels", "A2"]) == 1
        assert main(["convert-book", "%", "--levels", "A2"]) == 1

        assert versions(db) == []

    def test_full_title_wins_over_longer_ones(self, db):
        emma = make_book(title="Emma", level="C1")
        make_book(title="Emma and Other Stories", level="C1")

        assert main(["convert-book", "emma", "--levels", "A2"]) == 0

        assert db.scalars(select(GradedVersion)).one().book_id == emma.id

    def test_stops_at_the_daily_limit(self, db, monkeypatch, capsys):
        monkeypatch.setattr(settings, "daily_conversions_limit", 1)
        make_book(title="Dracula", level="C1")

        assert main(["convert-book", "Dracula", "--levels", "A2", "B1"]) == 1

        assert versions(db) == [("en", "A2", "pending")]
        assert "daily conversion limit" in capsys.readouterr().err

    def test_needs_an_openai_key(self, db, monkeypatch, capsys):
        monkeypatch.setattr(settings, "openai_api_key", "")
        make_book(title="Dracula", level="C1")

        assert main(["convert-book", "Dracula", "--levels", "A2"]) == 1

        assert versions(db) == []
        assert "OPENAI_API_KEY" in capsys.readouterr().err
