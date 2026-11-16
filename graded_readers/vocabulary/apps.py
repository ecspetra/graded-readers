from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class VocabularyConfig(AppConfig):
    name = "graded_readers.vocabulary"
    verbose_name = _("Vocabulary")
