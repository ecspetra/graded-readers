from celery import shared_task
from django.conf import settings

from .content import parse_content
from .models import BookContent
from .models import GradedVersion


@shared_task()
def parse_book_content(content_id: str, *, force: bool = False) -> str | None:
    """Parse the EPUB behind a BookContent into text blocks; return the status."""
    content = (
        BookContent.objects.select_related("book", "graded_version__book")
        .filter(id=content_id)
        .first()
    )
    if content is None:
        # Book/version deleted before the task ran
        return None
    return parse_content(content, force=force).status


@shared_task(
    soft_time_limit=settings.GRADED_VERSION_TIME_LIMIT,
    time_limit=settings.GRADED_VERSION_TIME_LIMIT + 60,
)
def convert_graded_version(version_id: str) -> str | None:
    """Convert a pending graded version with the language model; return the status."""
    from .conversion import convert_graded_version as convert  # noqa: PLC0415

    version = GradedVersion.objects.select_related("book").filter(id=version_id).first()
    if version is None:
        # Deleted before the task ran
        return None
    return convert(version).status
