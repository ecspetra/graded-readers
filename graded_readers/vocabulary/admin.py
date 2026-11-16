from django.contrib import admin

from .models import VocabularyItem


@admin.register(VocabularyItem)
class VocabularyItemAdmin(admin.ModelAdmin):
    list_display = ["word", "language", "user", "book", "created_at"]
    list_filter = ["language"]
    search_fields = ["word", "user__email"]
    raw_id_fields = ["user", "book"]
