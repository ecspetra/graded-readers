import uuid

from django.core.validators import FileExtensionValidator
from django.utils import timezone
from rest_framework import serializers

from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.languages import Language
from graded_readers.books.levels import Level
from graded_readers.books.models import Book
from graded_readers.books.models import BookContent
from graded_readers.books.models import BookTextBlock
from graded_readers.books.models import BookTextPage
from graded_readers.books.models import GradedVersion
from graded_readers.books.models import ReadingState
from graded_readers.books.models import validate_epub_size

WORDS_PER_MINUTE = 200
# Key of the book's own (not graded) text in ReadingState.source_progress
ORIGINAL_SOURCE = "original"


def _is_uuid(value: str) -> bool:
    try:
        uuid.UUID(value)
    except ValueError:
        return False
    return True


class GradedVersionSerializer(serializers.ModelSerializer[GradedVersion]):
    class Meta:
        model = GradedVersion
        fields = [
            "id",
            "level",
            "language",
            "status",
            "progress",
            "file",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class GradedVersionRequestSerializer(serializers.Serializer):
    language = serializers.ChoiceField(choices=Language.choices)
    level = serializers.ChoiceField(choices=Level.choices)


class BookListSerializer(serializers.ModelSerializer[Book]):
    """Only what a library card needs."""

    graded_versions = GradedVersionSerializer(many=True, read_only=True)
    is_owner = serializers.SerializerMethodField()
    is_favorite = serializers.SerializerMethodField()
    is_finished = serializers.SerializerMethodField()
    reading_progress = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = [
            "id",
            "title",
            "language",
            "authors",
            "tags",
            "cover",
            "graded_versions",
            "is_owner",
            "is_favorite",
            "is_finished",
            "reading_progress",
            "created_at",
        ]
        read_only_fields = fields

    def _state(self, book: Book) -> ReadingState | None:
        # Prefetched by the view as user_reading_states (only this user's row)
        states = getattr(book, "user_reading_states", None)
        return states[0] if states else None

    def get_is_owner(self, book: Book) -> bool:
        request = self.context.get("request")
        return bool(request and book.user_id and book.user_id == request.user.id)

    def get_is_favorite(self, book: Book) -> bool:
        state = self._state(book)
        return bool(state and state.is_favorite)

    def get_is_finished(self, book: Book) -> bool:
        state = self._state(book)
        return bool(state and state.finished_at)

    def get_reading_progress(self, book: Book) -> float:
        state = self._state(book)
        return state.progress if state else 0


class BookDetailSerializer(BookListSerializer):
    reading_time_minutes = serializers.SerializerMethodField()
    source_progress = serializers.SerializerMethodField()
    text_status = serializers.SerializerMethodField()

    class Meta(BookListSerializer.Meta):
        fields = [
            *BookListSerializer.Meta.fields,
            "description",
            "publisher",
            "publish_date",
            "copyright",
            "isbn",
            "original_file",
            "reading_time_minutes",
            "source_progress",
            # CEFR level of the original; "" until the text is parsed
            "level",
            # Parsing of the original text: the level is known once it is done
            "text_status",
            "updated_at",
        ]
        read_only_fields = fields

    def get_text_status(self, book: Book) -> str:
        content = getattr(book, "content", None)
        return content.status if content else ConversionStatus.PENDING

    def get_source_progress(self, book: Book) -> dict[str, float]:
        state = self._state(book)
        return state.source_progress if state else {}

    def get_reading_time_minutes(self, book: Book) -> int | None:
        content = getattr(book, "content", None)
        if content is None or not content.total_words:
            return None
        return max(1, round(content.total_words / WORDS_PER_MINUTE))


class BookUploadSerializer(serializers.Serializer):
    """POST /api/books/: only the file; everything else comes from the EPUB."""

    original_file = serializers.FileField(
        validators=[FileExtensionValidator(["epub"]), validate_epub_size],
    )


class ReadingStateSerializer(serializers.ModelSerializer[ReadingState]):
    is_finished = serializers.BooleanField(required=False)
    # Which text the progress belongs to: ORIGINAL_SOURCE or a graded version id
    source = serializers.CharField(required=False, write_only=True)

    class Meta:
        model = ReadingState
        fields = [
            "is_favorite",
            "is_finished",
            "progress",
            "source",
            "source_progress",
            "last_read_at",
            "finished_at",
        ]
        read_only_fields = ["source_progress", "last_read_at", "finished_at"]

    def to_representation(self, instance: ReadingState) -> dict:
        data = super().to_representation(instance)
        data["is_finished"] = instance.finished_at is not None
        return data

    def validate_source(self, source: str) -> str:
        if source == ORIGINAL_SOURCE:
            return source
        book = self.instance.book if self.instance else None
        if (
            book is None
            or not _is_uuid(source)
            or not GradedVersion.objects.filter(book=book, pk=source).exists()
        ):
            message = "Unknown text of this book."
            raise serializers.ValidationError(message)
        return source

    def validate(self, attrs: dict) -> dict:
        if "source" in attrs and "progress" not in attrs:
            raise serializers.ValidationError({"progress": "Required with source."})
        return attrs

    def update(self, instance: ReadingState, validated_data: dict) -> ReadingState:
        now = timezone.now()
        if "progress" in validated_data:
            progress = validated_data["progress"]
            instance.progress = progress
            instance.last_read_at = now
            source = validated_data.get("source", ORIGINAL_SOURCE)
            instance.source_progress = {**instance.source_progress, source: progress}
        if "is_favorite" in validated_data:
            instance.is_favorite = validated_data["is_favorite"]
        if "is_finished" in validated_data:
            is_finished = validated_data["is_finished"]
            if is_finished and instance.finished_at is None:
                instance.finished_at = now
            elif not is_finished:
                instance.finished_at = None
        instance.save()
        return instance


class BookContentSerializer(serializers.ModelSerializer[BookContent]):
    class Meta:
        model = BookContent
        fields = [
            "status",
            "error",
            "total_pages",
            "total_words",
            "words_per_page",
            "total_blocks",
            "total_length",
            "toc",
            "parsed_at",
        ]


class BookTextBlockSerializer(serializers.ModelSerializer[BookTextBlock]):
    html = serializers.CharField(source="clean_html")

    class Meta:
        model = BookTextBlock
        fields = ["index", "type", "html", "text_length", "previous_text_length"]


class BookTextPageSerializer(serializers.ModelSerializer[BookTextPage]):
    class Meta:
        model = BookTextPage
        fields = ["number", "html", "word_count"]
