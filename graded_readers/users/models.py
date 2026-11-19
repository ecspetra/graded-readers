
from typing import ClassVar

from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db.models import EmailField
from django.db.models import PositiveIntegerField
from django.urls import reverse
from django.utils.translation import gettext_lazy as _

from .managers import UserManager


class User(AbstractUser):
    """
    Default custom user model for Graded Readers.
    If adding fields that need to be filled at user signup,
    check forms.SignupForm and forms.SocialSignupForms accordingly.
    """

    username = None # type: ignore[assignment]
    email = EmailField(_("Email address"), unique=True)
    # Graded versions this user has requested. Never decreases (deleting a book
    # does not refund a conversion), so it can't be reset to get around the limit
    conversions_used = PositiveIntegerField(_("conversions used"), default=0)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects: ClassVar[UserManager] = UserManager()

    @property
    def conversions_limit(self) -> int:
        return settings.FREE_CONVERSIONS_LIMIT

    @property
    def conversions_left(self) -> int:
        return max(self.conversions_limit - self.conversions_used, 0)

    def get_absolute_url(self) -> str:
        """Get URL for user's detail view.

        Returns:
            str: URL for user detail.

        """
        return reverse("users:detail", kwargs={"pk": self.id})
