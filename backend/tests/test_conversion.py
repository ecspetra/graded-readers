import io
import uuid
import zipfile
from types import SimpleNamespace
from unittest import mock

import pytest
from sqlalchemy import select
from sqlalchemy import update

from app import storage
from app.books.conversion import convert_graded_version
from app.books.conversion.epub_converter import EpubConverter
from app.books.conversion.text_adapter import OpenAiTextAdapter
from app.books.conversion.text_adapter import TextAdaptationError
from app.books.conversion.text_adapter import build_prompt
from app.books.conversion.text_adapter import count_finished_paragraphs
from app.books.conversion.text_adapter import parse_adapted_paragraphs
from app.books.conversion.token_batcher import batch_by_tokens
from app.books.enums import ConversionStatus
from app.books.epub_parser import parse_epub
from app.books.tasks import convert_graded_version as convert_task
from app.config import settings
from app.models import BookContent
from app.models import GradedVersion

from .conftest import create
from .conftest import make_book
from .conftest import reload
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import make_standard_ebooks_epub
from .epub_factory import xhtml

CONVERSION = "app.books.conversion"
DELAY = "app.books.tasks.convert_graded_version.delay"


def word_count(text: str) -> int:
    return len(text.split())


class FakeAdapter:
    """Uppercases text outside tags; records every call."""

    def __init__(self, transform=None) -> None:
        self.calls: list[tuple[list[str], str, str | None]] = []
        self.transform = transform or self.upper_text

    @staticmethod
    def upper_text(markup: str) -> str:
        out, in_tag = [], False
        for char in markup:
            if char == "<":
                in_tag = True
            elif char == ">":
                in_tag = False
            out.append(char if in_tag else char.upper())
        return "".join(out)

    def adapt(self, paragraphs, level, target_language=None, on_progress=None):
        self.calls.append((list(paragraphs), level, target_language))
        if on_progress:
            on_progress(len(paragraphs))
        return [self.transform(p) for p in paragraphs]


def convert(data: bytes, adapter=None, **kwargs) -> bytes:
    converter = EpubConverter(adapter or FakeAdapter(), count=word_count, **kwargs)
    return converter.convert(io.BytesIO(data), "A2")


def read(data: bytes, name: str) -> str:
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        return archive.read(name).decode()


# ── Token batcher ────────────────────────────────────────────────────────────


class TestBatchByTokens:
    def test_closes_batch_once_limit_is_reached(self):
        units = ["a b", "c", "d e f", "g"]

        batches = batch_by_tokens(units, str, 3, word_count)

        assert batches == [["a b", "c"], ["d e f"], ["g"]]

    def test_no_units_no_batches(self):
        assert batch_by_tokens([], str, 10, word_count) == []

    def test_counts_tokens_with_tiktoken_by_default(self):
        batches = batch_by_tokens(["Hello world"] * 3, str, 4)

        assert batches == [["Hello world"] * 2, ["Hello world"]]


# ── Text adapter ─────────────────────────────────────────────────────────────


def chunk(text: str | None):
    delta = SimpleNamespace(content=text)
    return SimpleNamespace(choices=[SimpleNamespace(delta=delta)])


def fake_client(*pieces: str):
    client = mock.Mock()
    client.chat.completions.create.return_value = iter(
        [SimpleNamespace(choices=[]), *(chunk(p) for p in pieces), chunk(None)],
    )
    return client


class TestTextAdapter:
    @pytest.fixture(autouse=True)
    def _memory_cache(self, monkeypatch):
        store: dict = {}
        monkeypatch.setattr("app.cache.get", store.get)
        monkeypatch.setattr(
            "app.cache.set", lambda key, value, _timeout: store.update({key: value})
        )

    def test_prompt_numbers_paragraphs_and_names_level(self):
        prompt = build_prompt(["One.", "<em>Two</em>."], "B1", None)

        assert "CEFR level B1" in prompt
        assert "Translate" not in prompt
        assert prompt.endswith("[PARAGRAPH_0]: One.\n\n[PARAGRAPH_1]: <em>Two</em>.")

    def test_prompt_asks_for_translation(self):
        assert 'language with code "es"' in build_prompt(["One."], "A1", "es")

    def test_parses_answer_in_order(self):
        answer = "[PARAGRAPH_1]: Second.\n\n[PARAGRAPH_0]: First\nline.\n"

        assert parse_adapted_paragraphs(answer, 2) == ["First\nline.", "Second."]

    def test_wrong_paragraph_count_is_an_error(self):
        with pytest.raises(TextAdaptationError):
            parse_adapted_paragraphs("[PARAGRAPH_0]: Only one.", 2)

    def test_last_marker_is_still_streaming(self):
        assert count_finished_paragraphs("") == 0
        assert count_finished_paragraphs("[PARAGRAPH_0]: a") == 0
        assert count_finished_paragraphs("[PARAGRAPH_0]: a [PARAGRAPH_1]: b") == 1

    def test_streams_answer_reports_progress_and_caches_it(self, monkeypatch):
        monkeypatch.setattr(settings, "openai_model", "test-model")
        client = fake_client("[PARAGRAPH_0]: Uno.", "\n\n[PARAGRAPH_", "1]: Dos.")
        progress: list[int] = []

        adapter = OpenAiTextAdapter(client=client)
        result = adapter.adapt(["One.", "Two."], "A1", "es", progress.append)

        assert result == ["Uno.", "Dos."]
        assert progress == [1]
        kwargs = client.chat.completions.create.call_args.kwargs
        assert kwargs["model"] == "test-model"
        assert kwargs["stream"] is True

        # Same request again: answered from the cache
        progress.clear()
        again = OpenAiTextAdapter(client=fake_client()).adapt(
            ["One.", "Two."],
            "A1",
            "es",
            progress.append,
        )
        assert again == ["Uno.", "Dos."]
        assert progress == [2]

    def test_empty_answer_is_an_error(self):
        with pytest.raises(TextAdaptationError):
            OpenAiTextAdapter(client=fake_client("  ")).adapt(["One."], "A1")

    def test_missing_api_key_is_an_error(self, monkeypatch):
        monkeypatch.setattr(settings, "openai_api_key", "")
        with pytest.raises(TextAdaptationError):
            OpenAiTextAdapter().adapt(["One."], "A1")


# ── EPUB converter ───────────────────────────────────────────────────────────


class TestEpubConverter:
    def test_adapts_every_paragraph_and_keeps_the_rest(self):
        output = convert(make_simple_epub())

        parsed = parse_epub(io.BytesIO(output))
        texts = [block.html for block in parsed.blocks if block.html]
        assert texts == [
            "<h1>CHAPTER ONE</h1>",
            "<p>FIRST PARAGRAPH.</p>",
            "<p>SECOND ONE.</p>",
            "<h1>CHAPTER TWO</h1>",
            "<p>THIRD PARAGRAPH.</p>",
        ]
        # Images and TOC survive
        assert len(parsed.images) == 1
        assert [entry.title for entry in parsed.toc] == ["Chapter One", "Chapter Two"]

    def test_output_is_a_valid_epub_archive(self):
        output = convert(make_simple_epub())

        with zipfile.ZipFile(io.BytesIO(output)) as archive:
            first = archive.infolist()[0]
            assert first.filename == "mimetype"
            assert first.compress_type == zipfile.ZIP_STORED
            assert archive.read("mimetype") == b"application/epub+zip"
            assert "OEBPS/content.opf" in archive.namelist()
            assert "META-INF/container.xml" in archive.namelist()

    def test_keeps_inline_markup_and_namespace(self):
        markup = 'Hello <em>dear</em> <a href="x.xhtml">friend</a>.'
        data = make_epub([("ch.xhtml", xhtml(f"<p>{markup}</p>"))])
        adapter = FakeAdapter()

        output = convert(data, adapter)

        assert adapter.calls[0][0] == [markup]
        document = read(output, "OEBPS/ch.xhtml")
        assert '<p>HELLO <em>DEAR</em> <a href="x.xhtml">FRIEND</a>.</p>' in document
        assert document.count('xmlns="http://www.w3.org/1999/xhtml"') == 1

    def test_nested_content_is_adapted_once(self):
        data = make_epub(
            [
                (
                    "ch.xhtml",
                    xhtml(
                        "<blockquote><p>Quoted.</p></blockquote>"
                        "<ul><li><p>Item.</p></li><li>Plain item.</li></ul>",
                    ),
                ),
            ],
        )
        adapter = FakeAdapter()

        output = convert(data, adapter)

        assert adapter.calls[0][0] == ["Quoted.", "Item.", "Plain item."]
        document = read(output, "OEBPS/ch.xhtml")
        assert "<blockquote><p>QUOTED.</p></blockquote>" in document
        assert "<li><p>ITEM.</p></li><li>PLAIN ITEM.</li>" in document

    def test_skips_empty_elements(self):
        data = make_epub([("ch.xhtml", xhtml("<p> </p><p>Text.</p>"))])
        adapter = FakeAdapter()

        convert(data, adapter)

        assert adapter.calls[0][0] == ["Text."]

    def test_standard_ebooks_own_pages_are_not_adapted(self):
        adapter = FakeAdapter()

        output = convert(make_standard_ebooks_epub(), adapter)

        adapted = [text for call in adapter.calls for text in call[0]]
        assert adapted == ["I", "The Time Traveller spoke.", "Endnotes", "A note."]
        # The graded version is parsed for the reader too: they stay hidden there
        blocks = parse_epub(io.BytesIO(output)).blocks
        assert [block.html for block in blocks] == [
            "<h2>I</h2>",
            "<p>THE TIME TRAVELLER SPOKE.</p>",
            "<h2>ENDNOTES</h2>",
            "<p>A NOTE.</p>",
        ]

    def test_html_entities_are_not_lost(self):
        data = make_epub([("ch.xhtml", xhtml("<p>A&nbsp;B &mdash; C &amp; D</p>"))])
        adapter = FakeAdapter(transform=lambda text: text)

        output = convert(data, adapter)

        assert adapter.calls[0][0] == ["A\u00a0B \u2014 C &amp; D"]
        assert "<p>A\u00a0B \u2014 C &amp; D</p>" in read(output, "OEBPS/ch.xhtml")

    def test_broken_markup_in_answer_is_repaired(self):
        data = make_epub([("ch.xhtml", xhtml("<p>One.</p><p>Two.</p><p>Three.</p>"))])
        answers = iter(["Line<br>break & more", "<b>unclosed", "&bogus; text"])
        adapter = FakeAdapter(transform=lambda _: next(answers))

        output = convert(data, adapter)

        document = read(output, "OEBPS/ch.xhtml")
        assert "<p>Line<br/>break &amp; more</p>" in document
        assert "<p><b>unclosed</b></p>" in document
        # Still a well-formed document the parser can read
        assert len(parse_epub(io.BytesIO(output)).blocks) == 3

    def test_batches_paragraphs_and_reports_progress(self):
        body = "<p>One two.</p><p>Three.</p><p>Four.</p>"
        data = make_epub([("ch.xhtml", xhtml(body))])
        adapter = FakeAdapter()
        progress: list[tuple[int, int]] = []
        converter = EpubConverter(adapter, max_tokens_in_batch=2, count=word_count)

        converter.convert(io.BytesIO(data), "B2", "de", lambda *p: progress.append(p))

        batches = [call[0] for call in adapter.calls]
        assert batches == [["One two."], ["Three.", "Four."]]
        assert all(call[1:] == ("B2", "de") for call in adapter.calls)
        assert progress[0] == (0, 3)
        assert progress[-1] == (3, 3)

    def test_retries_batch_with_unusable_answer(self):
        data = make_epub([("ch.xhtml", xhtml("<p>One.</p>"))])
        adapter = FakeAdapter()
        real_adapt = adapter.adapt
        failures = iter([TextAdaptationError("bad")])

        def flaky(*args, **kwargs):
            error = next(failures, None)
            if error:
                raise error
            return real_adapt(*args, **kwargs)

        adapter.adapt = flaky

        assert "<p>ONE.</p>" in read(convert(data, adapter), "OEBPS/ch.xhtml")

    def test_gives_up_after_repeated_failures(self):
        data = make_epub([("ch.xhtml", xhtml("<p>One.</p>"))])
        adapter = mock.Mock()
        adapter.adapt.side_effect = TextAdaptationError("bad")

        with pytest.raises(TextAdaptationError):
            convert(data, adapter)
        assert adapter.adapt.call_count == 2


# ── Converting a graded version ──────────────────────────────────────────────


@pytest.fixture
def version():
    book = make_book(title="My Book: Part 1", data=make_simple_epub())
    return create(GradedVersion(book_id=book.id, language="es", level="A2"))


class TestConvertGradedVersion:
    def test_converts_saves_file_and_schedules_parsing(self, db, version, queued):
        adapter = FakeAdapter()

        result = convert_graded_version(db, db.merge(version), adapter)

        saved = reload(GradedVersion, version.id)
        assert result.status == saved.status == ConversionStatus.DONE
        assert saved.progress == 100
        assert saved.file.endswith("/my-book-part-1-es-a2.epub")
        assert adapter.calls[0][1:] == ("A2", "es")
        with storage.open_file(saved.file) as file:
            assert parse_epub(file).blocks[2].html == "<p>FIRST PARAGRAPH.</p>"
        content = db.scalar(select(BookContent).where(BookContent.graded_version_id == version.id))
        assert queued.of("parse_book_content") == [((str(content.id),), {"force": False})]

    def test_same_language_only_simplifies(self, db, version):
        version = db.merge(version)
        version.language = "en"
        db.commit()
        adapter = FakeAdapter()

        convert_graded_version(db, version, adapter)

        assert adapter.calls[0][2] is None

    def test_failure_marks_version_failed(self, db, version):
        adapter = mock.Mock()
        adapter.adapt.side_effect = RuntimeError("API down")

        result = convert_graded_version(db, db.merge(version), adapter)

        saved = reload(GradedVersion, version.id)
        assert result.status == saved.status == ConversionStatus.FAILED
        assert not saved.file

    def test_only_pending_version_is_converted(self, db, version):
        version = db.merge(version)
        version.status = ConversionStatus.PROCESSING
        db.commit()
        adapter = FakeAdapter()

        convert_graded_version(db, version, adapter)

        assert adapter.calls == []

    def test_task_runs_conversion(self, version):
        with mock.patch(
            f"{CONVERSION}.convert_graded_version",
            return_value=SimpleNamespace(status=ConversionStatus.DONE),
        ) as run:
            assert convert_task(str(version.id)) == ConversionStatus.DONE
        assert run.call_args.args[1].id == version.id

    def test_task_for_deleted_version_does_nothing(self, db, version):
        db.delete(db.merge(version))
        db.commit()

        assert convert_task(str(version.id)) is None


class TestRequestSchedulesConversion:
    def test_new_and_failed_requests_queue_conversion(self, client, user, queued, db):
        book = make_book(user, data=make_simple_epub())
        url = f"/api/books/{book.id}/graded-versions/"
        body = {"language": "es", "level": "B1"}

        version_id = client.post(url, json=body).json()["id"]
        assert queued.of("convert_graded_version") == [((version_id,), {})]

        # Already pending: not queued twice
        client.post(url, json=body)
        assert len(queued.of("convert_graded_version")) == 1

        db.execute(
            update(GradedVersion)
            .where(GradedVersion.id == uuid.UUID(version_id))
            .values(status=ConversionStatus.FAILED),
        )
        db.commit()
        client.post(url, json=body)
        assert queued.of("convert_graded_version") == [((version_id,), {})] * 2


def test_openai_client_uses_organization(monkeypatch):
    monkeypatch.setattr(settings, "openai_api_key", "sk-test")
    monkeypatch.setattr(settings, "openai_organization", "org-test")

    client = OpenAiTextAdapter().client

    assert client.organization == "org-test"
