import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _
from django.contrib.postgres.fields import ArrayField
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MaxValueValidator, RegexValidator
from django.conf import settings

from .languages import Language
from .tags import Tag
from .levels import Level
from .conversion_statuses import ConversionStatus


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
    language = models.CharField(_("language"), max_length=7, choices=Language.choices, db_index=True)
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

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, blank=True, null=True, related_name="books")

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
    level = models.CharField(_("level"), max_length=2, choices=Level.choices, db_index=True)
    language = models.CharField(_("language"), max_length=7, choices=Language.choices, db_index=True)
    status = models.CharField(_("conversion_status"), max_length=255, choices=ConversionStatus.choices, db_index=True, default=ConversionStatus.PENDING)
    progress = models.PositiveSmallIntegerField(default=0, validators=[MaxValueValidator(100)])
    file = models.FileField(
        _("graded file"),
        upload_to=book_graded_file_path,
        max_length=255,
        validators=[FileExtensionValidator(["epub"])],
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="graded_versions")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["book", "language", "level"],
                name="unique_graded_version",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.book} ({self.language}, {self.level})"
