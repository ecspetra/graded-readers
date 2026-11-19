from django.contrib import admin
from django.contrib import messages
from django.utils.translation import gettext_lazy as _
from django.utils.translation import ngettext

from .content import schedule_content_parsing
from .models import Book
from .models import BookContent
from .models import GradedVersion
from .models import ReadingState


class GradedVersionInline(admin.TabularInline):
    model = GradedVersion
    extra = 0
    fields = ["language", "level", "status", "progress", "file", "updated_at"]
    readonly_fields = ["updated_at"]
    show_change_link = True


def _content_status(obj: Book | GradedVersion) -> str:
    content = getattr(obj, "content", None)
    if content is None:
        return "—"
    if content.error:
        return f"{content.get_status_display()}: {content.error}"
    return content.get_status_display()


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "language",
        "level",
        "user",
        "isbn",
        "text_status",
        "created_at",
    ]
    list_filter = [("user", admin.EmptyFieldListFilter), "language", "level"]
    search_fields = ["title", "isbn"]
    # Books added here are catalog books (no owner); user books come only from the API
    readonly_fields = ["id", "user", "text_status", "created_at", "updated_at"]
    fields = [
        "id",
        "user",
        "title",
        "authors",
        "description",
        "language",
        "level",
        "tags",
        "isbn",
        "publisher",
        "publish_date",
        "copyright",
        "original_file",
        "text_status",
        "cover",
        "created_at",
        "updated_at",
    ]
    inlines = [GradedVersionInline]
    actions = ["reparse_text"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user", "content")

    @admin.display(description=_("text"))
    def text_status(self, obj: Book) -> str:
        return _content_status(obj)

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if "original_file" in form.changed_data:
            schedule_content_parsing(obj)

    def save_formset(self, request, form, formset, change):
        super().save_formset(request, form, formset, change)
        if formset.model is GradedVersion:
            for inline_form in formset.forms:
                instance = inline_form.instance
                if instance.pk and "file" in inline_form.changed_data:
                    schedule_content_parsing(instance)

    @admin.action(description=_("Re-parse original text"))
    def reparse_text(self, request, queryset):
        count = 0
        for book in queryset:
            if book.original_file:
                schedule_content_parsing(book, force=True)
                count += 1
        self.message_user(
            request,
            ngettext(
                "%d book queued for parsing.",
                "%d books queued for parsing.",
                count,
            )
            % count,
            messages.SUCCESS,
        )


@admin.register(GradedVersion)
class GradedVersionAdmin(admin.ModelAdmin):
    list_display = [
        "book",
        "language",
        "level",
        "status",
        "progress",
        "text_status",
        "updated_at",
    ]
    list_filter = ["status", "level", "language"]
    search_fields = ["book__title"]
    autocomplete_fields = ["book"]
    readonly_fields = ["id", "text_status", "created_at", "updated_at"]
    actions = ["reparse_text"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("book", "content")

    @admin.display(description=_("text"))
    def text_status(self, obj: GradedVersion) -> str:
        return _content_status(obj)

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if "file" in form.changed_data:
            schedule_content_parsing(obj)

    @admin.action(description=_("Re-parse text"))
    def reparse_text(self, request, queryset):
        count = 0
        for version in queryset:
            if version.file:
                schedule_content_parsing(version, force=True)
                count += 1
        self.message_user(
            request,
            ngettext(
                "%d version queued for parsing.",
                "%d versions queued for parsing.",
                count,
            )
            % count,
            messages.SUCCESS,
        )


@admin.register(BookContent)
class BookContentAdmin(admin.ModelAdmin):
    list_display = ["__str__", "status", "total_blocks", "total_length", "parsed_at"]
    list_filter = ["status"]
    search_fields = ["book__title", "graded_version__book__title"]
    list_select_related = ["book", "graded_version__book"]
    readonly_fields = [
        "id",
        "book",
        "graded_version",
        "status",
        "error",
        "source_hash",
        "total_blocks",
        "total_length",
        "toc",
        "parsed_at",
        "created_at",
        "updated_at",
    ]

    def has_add_permission(self, request):
        # Created automatically when a file is uploaded
        return False


@admin.register(ReadingState)
class ReadingStateAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "book",
        "is_favorite",
        "progress",
        "last_read_at",
        "finished_at",
    ]
    list_filter = ["is_favorite"]
    search_fields = ["user__email", "book__title"]
    raw_id_fields = ["user", "book"]
