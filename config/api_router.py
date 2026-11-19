from django.conf import settings
from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.routers import SimpleRouter

from graded_readers.books.api.views import BookViewSet
from graded_readers.books.api.views import GradedVersionViewSet
from graded_readers.users.api.views import MeView
from graded_readers.vocabulary.api.views import VocabularyViewSet

router = DefaultRouter() if settings.DEBUG else SimpleRouter()

router.register("books", BookViewSet, basename="book")
router.register("graded-versions", GradedVersionViewSet, basename="graded-version")
router.register("vocabulary", VocabularyViewSet, basename="vocabulary")


app_name = "api"
urlpatterns = [
    path("users/me/", MeView.as_view(), name="user-me"),
    *router.urls,
]
