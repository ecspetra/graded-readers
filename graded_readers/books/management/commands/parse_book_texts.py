from django.core.management.base import BaseCommand

from graded_readers.books.content import get_or_create_content
from graded_readers.books.content import parse_content
from graded_readers.books.content import schedule_content_parsing
from graded_readers.books.models import Book
from graded_readers.books.models import GradedVersion


class Command(BaseCommand):
    help = "Parse the EPUB text of all books and graded versions into reader blocks."

    def add_arguments(self, parser):
        parser.add_argument(
            "--force",
            action="store_true",
            help="Re-parse even when the file hasn't changed since the last parse.",
        )
        parser.add_argument(
            "--sync",
            action="store_true",
            help="Parse in this process instead of queueing Celery tasks.",
        )

    def handle(self, *args, force: bool = False, sync: bool = False, **options):
        sources = [
            *Book.objects.exclude(original_file=""),
            *GradedVersion.objects.select_related("book").exclude(file=""),
        ]
        for source in sources:
            if sync:
                content = parse_content(get_or_create_content(source), force=force)
                line = f"{source}: {content.get_status_display()}"
                if content.error:
                    line += f" ({content.error})"
                self.stdout.write(line)
            else:
                schedule_content_parsing(source, force=force)

        if not sync:
            self.stdout.write(
                self.style.SUCCESS(f"Queued {len(sources)} texts for parsing."),
            )
