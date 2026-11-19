from __future__ import annotations

from typing import TYPE_CHECKING

from django.db.models import CharField
from django.db.models import Exists
from django.db.models import F
from django.db.models import Func
from django.db.models import OuterRef
from django.db.models import Prefetch
from django.db.models import Q
from django.db.models import Value
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.mixins import DestroyModelMixin
from rest_framework.mixins import ListModelMixin
from rest_framework.mixins import RetrieveModelMixin
from rest_framework.permissions import AllowAny
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.models import Book
from graded_readers.books.models import GradedVersion
from graded_readers.books.models import ReadingState
from graded_readers.books.queries import can_manage_book
from graded_readers.books.queries import visible_books
from graded_readers.books.queries import visible_graded_versions
from graded_readers.books.services import create_book_from_upload
from graded_readers.books.services import request_graded_version

from .content_views import BookContentActionsMixin
from .pagination import StandardResultsSetPagination
from .serializers import BookDetailSerializer
from .serializers import BookListSerializer
from .serializers import BookUploadSerializer
from .serializers import GradedVersionRequestSerializer
from .serializers import GradedVersionSerializer
from .serializers import ReadingStateSerializer

if TYPE_CHECKING:
    from rest_framework.request import Request

# Library sections (?list=)
PUBLIC_LIBRARY = "public_library"
MY_BOOKS = "my_books"
CURRENTLY_READING = "currently_reading"
FINISHED = "finished"
FAVORITES = "favorites"
PERSONAL_LISTS = {MY_BOOKS, CURRENTLY_READING, FINISHED, FAVORITES}

# Anyone can read the catalog; everything that changes data needs an account
PUBLIC_ACTIONS = {"list", "retrieve", "text_content", "text_page", "text_blocks"}


def _versions_visible_to(user) -> Q:
    """Unfinished versions are visible only to whoever manages the book."""
    done = Q(status=ConversionStatus.DONE)
    if not user.is_authenticated:
        return done
    if user.is_staff:
        return done | Q(book__user=user) | Q(book__user__isnull=True)
    return done | Q(book__user=user)


class BookViewSet(
    BookContentActionsMixin,
    ListModelMixin,
    RetrieveModelMixin,
    DestroyModelMixin,
    GenericViewSet,
):
    """
    GET    /api/books/?list=&search=&language=&level=&tag=&page=&page_size=
    GET    /api/books/{id}/
    POST   /api/books/                       multipart {original_file}
    DELETE /api/books/{id}/                  owner (catalog books: staff)
    POST   /api/books/{id}/graded-versions/  {language, level}
    PATCH  /api/books/{id}/reading-state/    {is_favorite?, is_finished?, progress?}
    """

    pagination_class = StandardResultsSetPagination
    content_lookup = "book"

    def get_permissions(self):
        if self.action in PUBLIC_ACTIONS:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == "list":
            return BookListSerializer
        return BookDetailSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = visible_books(user)
        if self.action in {"text_content", "text_page", "text_blocks"}:
            return queryset

        queryset = queryset.select_related("content").prefetch_related(
            Prefetch(
                "graded_versions",
                queryset=GradedVersion.objects.filter(
                    _versions_visible_to(user),
                ).order_by(
                    "language",
                    "level",
                ),
            ),
        )
        if user.is_authenticated:
            queryset = queryset.prefetch_related(
                Prefetch(
                    "reading_states",
                    queryset=ReadingState.objects.filter(user=user),
                    to_attr="user_reading_states",
                ),
            )
        if self.action == "list":
            queryset = self._filter_list(queryset)
        return queryset

    def _filter_list(self, queryset):  # noqa: C901
        params = self.request.query_params
        user = self.request.user
        list_type = params.get("list") or PUBLIC_LIBRARY

        if list_type in PERSONAL_LISTS and not user.is_authenticated:
            return queryset.none()
        # A user's own book appears in lists only once a version was requested:
        # a book that was just uploaded and never converted stays hidden
        queryset = queryset.filter(
            Q(user__isnull=True)
            | Exists(GradedVersion.objects.filter(book=OuterRef("pk"))),
        )
        if list_type == PUBLIC_LIBRARY:
            queryset = queryset.filter(user__isnull=True)
        elif list_type == MY_BOOKS:
            queryset = queryset.filter(user=user)
        elif list_type == CURRENTLY_READING:
            queryset = queryset.filter(
                reading_states__user=user,
                reading_states__last_read_at__isnull=False,
                reading_states__finished_at__isnull=True,
            ).order_by("-reading_states__last_read_at")
        elif list_type == FINISHED:
            queryset = queryset.filter(
                reading_states__user=user,
                reading_states__finished_at__isnull=False,
            ).order_by("-reading_states__finished_at")
        elif list_type == FAVORITES:
            queryset = queryset.filter(
                reading_states__user=user,
                reading_states__is_favorite=True,
            ).order_by("-reading_states__updated_at")
        else:
            return queryset.none()

        if search := params.get("search", "").strip():
            queryset = queryset.annotate(
                authors_text=Func(
                    F("authors"),
                    Value(" "),
                    function="array_to_string",
                    output_field=CharField(),
                ),
            ).filter(Q(title__icontains=search) | Q(authors_text__icontains=search))
        if tag := params.get("tag"):
            queryset = queryset.filter(tags__contains=[tag])
        # Versions are checked with Exists, not a join: a join returns the book
        # once per matching version, so it would show up several times in a list
        done_versions = GradedVersion.objects.filter(
            book=OuterRef("pk"),
            status=ConversionStatus.DONE,
        )
        if language := params.get("language"):
            # The original language or a finished version in it
            queryset = queryset.filter(
                Q(language=language) | Exists(done_versions.filter(language=language)),
            )
        if level := params.get("level"):
            queryset = queryset.filter(Exists(done_versions.filter(level=level)))
        return queryset.distinct()

    def create(self, request: Request) -> Response:
        serializer = BookUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        book = create_book_from_upload(
            request.user,
            serializer.validated_data["original_file"],
        )
        book = self.get_queryset().get(pk=book.pk)
        data = BookDetailSerializer(book, context=self.get_serializer_context()).data
        return Response(data, status=status.HTTP_201_CREATED)

    def perform_destroy(self, instance: Book) -> None:
        if not can_manage_book(self.request.user, instance):
            msg = "You can't delete this book."
            raise PermissionDenied(msg)
        instance.delete()

    @action(detail=True, methods=["post"], url_path="graded-versions")
    def graded_versions(self, request: Request, pk=None) -> Response:
        book = self.get_object()
        if not can_manage_book(request.user, book):
            msg = "You can only convert your own books."
            raise PermissionDenied(msg)
        serializer = GradedVersionRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        version, is_new = request_graded_version(
            request.user,
            book,
            serializer.validated_data["language"],
            serializer.validated_data["level"],
        )
        return Response(
            GradedVersionSerializer(
                version,
                context=self.get_serializer_context(),
            ).data,
            status=status.HTTP_201_CREATED if is_new else status.HTTP_200_OK,
        )

    @action(detail=True, methods=["patch"], url_path="reading-state")
    def reading_state(self, request: Request, pk=None) -> Response:
        book = self.get_object()
        state, _ = ReadingState.objects.get_or_create(user=request.user, book=book)
        serializer = ReadingStateSerializer(state, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class GradedVersionViewSet(
    BookContentActionsMixin,
    RetrieveModelMixin,
    DestroyModelMixin,
    GenericViewSet,
):
    """
    GET    /api/graded-versions/{id}/            status and progress (polling)
    DELETE /api/graded-versions/{id}/            whoever manages the book
    GET    /api/graded-versions/{id}/content/... reader text
    """

    serializer_class = GradedVersionSerializer
    content_lookup = "graded_version"

    def get_permissions(self):
        if self.action in PUBLIC_ACTIONS:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        return visible_graded_versions(user).filter(_versions_visible_to(user))

    def perform_destroy(self, instance: GradedVersion) -> None:
        if not can_manage_book(self.request.user, instance.book):
            msg = "You can't delete this version."
            raise PermissionDenied(msg)
        instance.delete()
