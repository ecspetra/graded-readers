from celery import shared_task

from .content import parse_content
from .models import BookContent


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
