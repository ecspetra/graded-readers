from django.db import models
from django.utils.translation import gettext_lazy as _


class BookTextBlockTypes(models.TextChoices):
    PARAGRAPH = "paragraph", _("Paragraph")
    HEADING = "heading", _("Heading")
    IMAGE = "image", _("Image")
    DIVIDER = "divider", _("Divider")
