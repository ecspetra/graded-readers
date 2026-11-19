# ruff: noqa: PLR2004 - expected values in assertions
import io
import zipfile
from types import SimpleNamespace
from unittest import mock

import pytest
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile

from graded_readers.books.conversion import convert_graded_version
from graded_readers.books.conversion.epub_converter import EpubConverter
from graded_readers.books.conversion.text_adapter import OpenAiTextAdapter
from graded_readers.books.conversion.text_adapter import TextAdaptationError
from graded_readers.books.conversion.text_adapter import build_prompt
from graded_readers.books.conversion.text_adapter import count_finished_paragraphs
from graded_readers.books.conversion.text_adapter import parse_adapted_paragraphs
from graded_readers.books.conversion.token_batcher import batch_by_tokens
from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.epub_parser import parse_epub
from graded_readers.books.models import Book
from graded_readers.books.models import GradedVersion
from graded_readers.books.tasks import convert_graded_version as convert_task

from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml

CONVERSION = "graded_readers.books.conversion"
DELAY = "graded_readers.books.tasks.convert_graded_version.delay"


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
    def _clear_cache(self):
        cache.clear()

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

    def test_streams_answer_reports_progress_and_caches_it(self, settings):
        settings.OPENAI_MODEL = "test-model"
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

    def test_missing_api_key_is_an_error(self, settings):
        settings.OPENAI_API_KEY = ""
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


@pytest.mark.django_db
class TestConvertGradedVersion:
    @pytest.fixture
    def version(self) -> GradedVersion:
        book = Book.objects.create(
            title="My Book: Part 1",
            language="en",
            original_file=SimpleUploadedFile("book.epub", make_simple_epub()),
        )
        return GradedVersion.objects.create(book=book, language="es", level="A2")

    def test_converts_saves_file_and_schedules_parsing(self, version):
        adapter = FakeAdapter()

        with mock.patch(f"{CONVERSION}.schedule_content_parsing") as parse:
            result = convert_graded_version(version, adapter)

        version.refresh_from_db()
        assert result.status == version.status == ConversionStatus.DONE
        assert version.progress == 100
        assert version.file.name.endswith("/my-book-part-1-es-a2.epub")
        assert adapter.calls[0][1:] == ("A2", "es")
        with version.file.open("rb") as file:
            assert parse_epub(file).blocks[2].html == "<p>FIRST PARAGRAPH.</p>"
        parse.assert_called_once_with(version)

    def test_same_language_only_simplifies(self, version):
        version.language = "en"
        version.save()
        adapter = FakeAdapter()

        with mock.patch(f"{CONVERSION}.schedule_content_parsing"):
            convert_graded_version(version, adapter)

        assert adapter.calls[0][2] is None

    def test_failure_marks_version_failed(self, version):
        adapter = mock.Mock()
        adapter.adapt.side_effect = RuntimeError("API down")

        result = convert_graded_version(version, adapter)

        version.refresh_from_db()
        assert result.status == version.status == ConversionStatus.FAILED
        assert not version.file

    def test_only_pending_version_is_converted(self, version):
        version.status = ConversionStatus.PROCESSING
        version.save()
        adapter = FakeAdapter()

        convert_graded_version(version, adapter)

        assert adapter.calls == []

    def test_task_runs_conversion(self, version):
        with mock.patch(
            f"{CONVERSION}.convert_graded_version",
            return_value=SimpleNamespace(status=ConversionStatus.DONE),
        ) as run:
            assert convert_task(str(version.id)) == ConversionStatus.DONE
        assert run.call_args.args[0] == version

    def test_task_for_deleted_version_does_nothing(self, version):
        version_id = str(version.id)
        version.delete()

        assert convert_task(version_id) is None


@pytest.mark.django_db
class TestRequestSchedulesConversion:
    def test_new_and_failed_requests_queue_conversion(
        self,
        client,
        user,
        django_capture_on_commit_callbacks,
    ):
        client.force_login(user)
        book = Book.objects.create(
            title="Test",
            language="en",
            user=user,
            original_file=SimpleUploadedFile("book.epub", make_simple_epub()),
        )
        url = f"/api/books/{book.id}/graded-versions/"

        with (
            mock.patch(DELAY) as delay,
            django_capture_on_commit_callbacks(execute=True),
        ):
            response = client.post(url, {"language": "es", "level": "B1"})
        version_id = response.data["id"]
        delay.assert_called_once_with(str(version_id))

        # Already pending: not queued twice
        with (
            mock.patch(DELAY) as delay,
            django_capture_on_commit_callbacks(execute=True),
        ):
            client.post(url, {"language": "es", "level": "B1"})
        delay.assert_not_called()

        GradedVersion.objects.filter(id=version_id).update(
            status=ConversionStatus.FAILED,
        )
        with (
            mock.patch(DELAY) as delay,
            django_capture_on_commit_callbacks(execute=True),
        ):
            client.post(url, {"language": "es", "level": "B1"})
        delay.assert_called_once_with(str(version_id))
