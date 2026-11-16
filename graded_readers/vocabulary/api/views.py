import uuid
from typing import TYPE_CHECKING

from django.db import IntegrityError
from django.db import transaction
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.mixins import CreateModelMixin
from rest_framework.mixins import DestroyModelMixin
from rest_framework.mixins import ListModelMixin
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

from graded_readers.vocabulary.models import VocabularyItem

from .pagination import StandardResultsSetPagination
from .serializers import VocabularyItemSerializer

if TYPE_CHECKING:
    from rest_framework.request import Request

DUPLICATE_WORD_ERROR = {"word": "This word is already in your vocabulary."}


class VocabularyViewSet(
    ListModelMixin,
    CreateModelMixin,
    DestroyModelMixin,
    GenericViewSet,
):
    """
    GET    /api/vocabulary/?search=&book=&language=&page=&page_size=
    POST   /api/vocabulary/            {word, usage_example?, book?, language?}
    DELETE /api/vocabulary/{id}/
    GET    /api/vocabulary/stats/      totals over all the user's words
    """

    serializer_class = VocabularyItemSerializer
    pagination_class = StandardResultsSetPagination
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = VocabularyItem.objects.filter(user=self.request.user).select_related(
            "book",
        )
        if self.action != "list":
            return queryset

        params = self.request.query_params
        if search := params.get("search", "").strip():
            queryset = queryset.filter(word__icontains=search)
        if language := params.get("language"):
            queryset = queryset.filter(language=language)
        if book := params.get("book"):
            try:
                queryset = queryset.filter(book_id=uuid.UUID(book))
            except ValueError:
                return queryset.none()
        return queryset

    def perform_create(self, serializer):
        # The serializer checks for duplicates, but two parallel requests can
        # both pass that check: the DB constraint is the final guard
        try:
            with transaction.atomic():
                serializer.save(user=self.request.user)
        except IntegrityError as exc:
            raise ValidationError(DUPLICATE_WORD_ERROR) from exc

    @action(detail=False, methods=["get"])
    def stats(self, request: Request) -> Response:
        items = self.get_queryset()
        books = (
            items.filter(book__isnull=False)
            .values("book_id", "book__title")
            .distinct()
            .order_by("book__title")
        )
        languages = (
            items.values_list("language", flat=True).distinct().order_by("language")
        )
        return Response(
            {
                "total_words": items.count(),
                "books": [
                    {"id": str(b["book_id"]), "title": b["book__title"]} for b in books
                ],
                "languages": list(languages),
            },
        )
