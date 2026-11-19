from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class BooksConfig(AppConfig):
    name = "graded_readers.books"
    verbose_name = _("Books")

    def ready(self):
        from . import signals  # noqa: F401, PLC0415 - registers the receivers
