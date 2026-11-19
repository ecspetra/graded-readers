import uuid

from django.conf import settings
from django.db import models
from django.db.models.functions import Lower
from django.utils.translation import gettext_lazy as _

from graded_readers.books.languages import Language
from graded_readers.books.models import Book


class VocabularyItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    word = models.CharField(max_length=255)
    usage_example = models.TextField(blank=True)
    language = models.CharField(
        _("language"),
        max_length=7,
        choices=Language.choices,
        db_index=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="vocabulary_items",
    )
    book = models.ForeignKey(
        Book,
        on_delete=models.SET_NULL,
        null=True,
        related_name="vocabulary_items",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("word"),
                "user",
                "language",
                name="unique_word_per_user",
            ),
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.word
