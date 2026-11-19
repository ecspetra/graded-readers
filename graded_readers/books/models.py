import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _
from django.contrib.postgres.fields import ArrayField
from django.core.exceptions import ValidationError
from django.core.validators import (
    FileExtensionValidator,
    MaxValueValidator,
    MinValueValidator,
    RegexValidator,
)
from django.conf import settings

from .languages import Language
from .tags import Tag
from .levels import Level
from .conversion_statuses import ConversionStatus
from .book_text_block_types import BookTextBlockTypes


MAX_EPUB_SIZE = 10 * 1024 * 1024


def book_original_file_path(instance: "Book", filename: str) -> str:
    return f"books/{instance.id}/original/{filename}"


def book_graded_file_path(instance: "GradedVersion", filename: str) -> str:
    return f"books/{instance.book_id}/graded/{instance.id}/{filename}"


def book_cover_path(instance: "Book", filename: str) -> str:
    return f"books/{instance.id}/cover/{filename}"


def validate_epub_size(file) -> None:
    if file.size > MAX_EPUB_SIZE:
        raise ValidationError(_("The EPUB file must not exceed 10 MB."))


class Book(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    language = models.CharField(
        _("language"), max_length=7, choices=Language.choices, db_index=True
    )
    # CEFR level of the original text, detected when the text is parsed
    # (see level_detection). Empty until then or if there is too little text
    level = models.CharField(
        _("level"), max_length=2, choices=Level.choices, blank=True
    )
    publisher = models.CharField(max_length=255, blank=True)
    publish_date = models.DateField(null=True, blank=True)
    copyright = models.CharField(max_length=255, blank=True)
    tags = ArrayField(
        models.CharField(max_length=30, choices=Tag.choices),
        default=list,
        blank=True,
    )
    authors = ArrayField(models.CharField(max_length=255), default=list, blank=True)
    isbn = models.CharField(
        _("ISBN"),
        max_length=13,
        null=True,
        blank=True,
        validators=[RegexValidator(r"^(\d{9}[\dX]|\d{13})$")],
    )
    original_file = models.FileField(
        _("original file"),
        upload_to=book_original_file_path,
        max_length=255,
        validators=[FileExtensionValidator(["epub"]), validate_epub_size],
    )
    cover = models.ImageField(
        _("cover"),
        upload_to=book_cover_path,
        max_length=255,
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name="books",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "isbn"],
                condition=~models.Q(isbn=""),
                name="unique_book_isbn_per_user",
            ),
            models.UniqueConstraint(
                fields=["isbn"],
                condition=models.Q(user__isnull=True) & ~models.Q(isbn=""),
                name="unique_public_book_isbn",
            ),
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class GradedVersion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    level = models.CharField(
        _("level"), max_length=2, choices=Level.choices, db_index=True
    )
    language = models.CharField(
        _("language"), max_length=7, choices=Language.choices, db_index=True
    )
    status = models.CharField(
        _("conversion_status"),
        max_length=255,
        choices=ConversionStatus.choices,
        db_index=True,
        default=ConversionStatus.PENDING,
    )
    progress = models.PositiveSmallIntegerField(
        default=0, validators=[MaxValueValidator(100)]
    )
    file = models.FileField(
        _("graded file"),
        upload_to=book_graded_file_path,
        max_length=255,
        validators=[FileExtensionValidator(["epub"])],
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    book = models.ForeignKey(
        Book, on_delete=models.CASCADE, related_name="graded_versions"
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["book", "language", "level"],
                name="unique_graded_version",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.book} ({self.language}, {self.level})"


class BookContent(models.Model):
    """Parsed, reader-ready text of one EPUB: the book's original or one graded version.

    The text itself lives in BookTextBlock rows (a flat, ordered stream of blocks),
    so it works the same for any EPUB structure; chapters are only an optional TOC
    pointing at block indexes.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Exactly one of these is set (see the check constraint below)
    book = models.OneToOneField(
        Book,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="content",
    )
    graded_version = models.OneToOneField(
        GradedVersion,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="content",
    )
    status = models.CharField(
        _("parsing status"),
        max_length=20,
        choices=ConversionStatus.choices,
        default=ConversionStatus.PENDING,
        db_index=True,
    )
    error = models.TextField(_("parsing error"), blank=True)
    source_hash = models.CharField(_("source file SHA-256"), max_length=64, blank=True)
    total_blocks = models.PositiveIntegerField(default=0)
    total_length = models.PositiveBigIntegerField(default=0)
    total_pages = models.PositiveIntegerField(default=0)
    total_words = models.PositiveIntegerField(default=0)
    # settings.BOOK_PAGE_WORDS at parse time: pages are rebuilt when it changes
    words_per_page = models.PositiveIntegerField(default=0)
    # [{"title": str, "level": int, "block_index": int, "page": int}, ...]
    toc = models.JSONField(default=list, blank=True)
    parsed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    models.Q(book__isnull=False, graded_version__isnull=True)
                    | models.Q(book__isnull=True, graded_version__isnull=False)
                ),
                name="book_content_single_source",
            ),
        ]

    def __str__(self) -> str:
        return f"Content of {self.graded_version or self.book}"

    @property
    def owner_book(self) -> Book:
        return self.book if self.book_id else self.graded_version.book

    @property
    def source_file(self):
        return self.book.original_file if self.book_id else self.graded_version.file


class BookTextBlock(models.Model):
    content = models.ForeignKey(
        BookContent, on_delete=models.CASCADE, related_name="blocks"
    )
    index = models.PositiveIntegerField()
    type = models.CharField(
        _("block type"),
        max_length=10,
        choices=BookTextBlockTypes.choices,
    )
    clean_html = models.TextField(_("sanitized HTML"))
    text_length = models.PositiveIntegerField(default=0)
    # Sum of text_length of all blocks before this one: reading progress in O(1)
    previous_text_length = models.PositiveBigIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["content", "index"], name="unique_block_index"
            ),
        ]
        ordering = ["index"]

    def __str__(self) -> str:
        return f"{self.content} #{self.index} ({self.type})"


class BookTextPage(models.Model):
    """A reader page: exactly BookContent.words_per_page words (the last may have fewer)."""

    content = models.ForeignKey(
        BookContent, on_delete=models.CASCADE, related_name="pages"
    )
    number = models.PositiveIntegerField()
    html = models.TextField(_("sanitized HTML"))
    word_count = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["content", "number"], name="unique_page_number"
            ),
        ]
        ordering = ["number"]

    def __str__(self) -> str:
        return f"{self.content} p.{self.number}"


class ReadingState(models.Model):
    """One user's relation to one book: favorite, finished, reading progress.

    "Currently reading" = has been opened (last_read_at) and is not finished.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reading_states",
    )
    book = models.ForeignKey(
        Book, on_delete=models.CASCADE, related_name="reading_states"
    )
    is_favorite = models.BooleanField(default=False)
    # Share of the text read, 0..1
    progress = models.FloatField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(1)],
    )
    # Progress of each text the user has opened: {"original" | version id: 0..1}.
    # `progress` above is the one of the text read last
    source_progress = models.JSONField(default=dict, blank=True)
    last_read_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "book"], name="unique_reading_state"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user} — {self.book}"
