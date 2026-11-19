"""Remove files from media storage when the rows that own them are deleted.

Django deletes rows on cascade (user -> books -> versions -> content) but never
the files. post_delete fires for every cascaded row too, so this covers
deleting a book, a single version and a whole account.
"""

from __future__ import annotations

import contextlib
import logging
from pathlib import Path

from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models.signals import post_delete
from django.dispatch import receiver

from .models import Book
from .models import BookContent
from .models import GradedVersion

logger = logging.getLogger(__name__)


def delete_storage_dir(directory: str) -> None:
    """Delete a directory of media storage with everything inside it."""
    try:
        subdirs, files = default_storage.listdir(directory)
    except FileNotFoundError, NotImplementedError:
        return
    for name in files:
        default_storage.delete(f"{directory}/{name}")
    for name in subdirs:
        delete_storage_dir(f"{directory}/{name}")
    # FileSystemStorage leaves empty directories behind; other storages have none
    path = getattr(default_storage, "path", None)
    if path is not None:
        with contextlib.suppress(OSError, NotImplementedError):
            Path(path(directory)).rmdir()


def _delete_after_commit(directory: str) -> None:
    # A rolled back delete must keep its files
    def delete() -> None:
        try:
            delete_storage_dir(directory)
        except Exception:
            logger.exception("Could not delete %s", directory)

    transaction.on_commit(delete)


@receiver(post_delete, sender=Book)
def delete_book_files(sender, instance: Book, **kwargs) -> None:
    _delete_after_commit(f"books/{instance.id}")


@receiver(post_delete, sender=GradedVersion)
def delete_graded_version_files(sender, instance: GradedVersion, **kwargs) -> None:
    _delete_after_commit(f"books/{instance.book_id}/graded/{instance.id}")


@receiver(post_delete, sender=BookContent)
def delete_content_images(sender, instance: BookContent, **kwargs) -> None:
    book_id = (
        instance.book_id
        or GradedVersion.objects.filter(
            id=instance.graded_version_id,
        )
        .values_list("book_id", flat=True)
        .first()
    )
    if book_id:
        _delete_after_commit(f"books/{book_id}/content/{instance.id}")
