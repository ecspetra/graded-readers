from rest_framework.mixins import ListModelMixin
from rest_framework.mixins import RetrieveModelMixin
from rest_framework.mixins import CreateModelMixin
from rest_framework.mixins import DestroyModelMixin
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated

from graded_readers.books.content import schedule_content_parsing
from graded_readers.books.models import Book

from .content_views import BookContentActionsMixin
from .content_views import visible_books
from .content_views import visible_graded_versions
from .serializers import BookSerializer
from .pagination import StandardResultsSetPagination


class BookViewSet(
    BookContentActionsMixin,
    ListModelMixin,
    RetrieveModelMixin,
    CreateModelMixin,
    DestroyModelMixin,
    GenericViewSet,
):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    pagination_class = StandardResultsSetPagination
    permission_classes = [IsAuthenticated]
    content_lookup = "book"

    def get_queryset(self):
        # Reader text: only the user's own books and public ones (404 otherwise)
        if self.action in {"text_content", "text_page", "text_blocks"}:
            return visible_books(self.request.user)
        return super().get_queryset()

    def perform_create(self, serializer):
        book = serializer.save(user=self.request.user)
        schedule_content_parsing(book)


class GradedVersionViewSet(BookContentActionsMixin, GenericViewSet):
    """Only the reader text endpoints for now: /api/graded-versions/{id}/content/..."""

    permission_classes = [IsAuthenticated]
    content_lookup = "graded_version"

    def get_queryset(self):
        return visible_graded_versions(self.request.user)
