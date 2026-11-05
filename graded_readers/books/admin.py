from django.contrib import admin

from .models import Book
from .models import GradedVersion


class GradedVersionInline(admin.TabularInline):
    model = GradedVersion
    extra = 0
    fields = ["language", "level", "status", "progress", "file", "updated_at"]
    readonly_fields = ["updated_at"]
    show_change_link = True


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ["title", "language", "user", "isbn", "created_at"]
    list_filter = [("user", admin.EmptyFieldListFilter), "language"]
    search_fields = ["title", "isbn"]
    autocomplete_fields = ["user"]
    readonly_fields = ["id", "created_at", "updated_at"]
    fields = [
        "id",
        "user",
        "title",
        "authors",
        "description",
        "language",
        "tags",
        "isbn",
        "publisher",
        "publish_date",
        "copyright",
        "original_file",
        "cover",
        "created_at",
        "updated_at",
    ]
    inlines = [GradedVersionInline]


@admin.register(GradedVersion)
class GradedVersionAdmin(admin.ModelAdmin):
    list_display = ["book", "language", "level", "status", "progress", "updated_at"]
    list_filter = ["status", "level", "language"]
    search_fields = ["book__title"]
    autocomplete_fields = ["book"]
    readonly_fields = ["id", "created_at", "updated_at"]
