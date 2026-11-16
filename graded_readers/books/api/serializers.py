from rest_framework import serializers

from graded_readers.books.models import Book
from graded_readers.books.models import BookContent
from graded_readers.books.models import BookTextBlock
from graded_readers.books.models import BookTextPage
from graded_readers.books.models import GradedVersion


class GradedVersionSerializer(serializers.ModelSerializer[GradedVersion]):
    class Meta:
        model = GradedVersion
        fields = ["id", "level", "language", "status", "progress", "file", "created_at", "updated_at"]

class BookSerializer(serializers.ModelSerializer[Book]):
    graded_versions = GradedVersionSerializer(many=True, read_only=True)

    class Meta:
        model = Book
        fields = ["id", "title", "description", "language", "publisher", "publish_date", "copyright", "tags", "authors", "isbn", "original_file", "cover", "graded_versions", "created_at", "updated_at"]


class BookContentSerializer(serializers.ModelSerializer[BookContent]):
    class Meta:
        model = BookContent
        fields = [
            "status",
            "error",
            "total_pages",
            "total_words",
            "words_per_page",
            "total_blocks",
            "total_length",
            "toc",
            "parsed_at",
        ]


class BookTextBlockSerializer(serializers.ModelSerializer[BookTextBlock]):
    html = serializers.CharField(source="clean_html")

    class Meta:
        model = BookTextBlock
        fields = ["index", "type", "html", "text_length", "previous_text_length"]


class BookTextPageSerializer(serializers.ModelSerializer[BookTextPage]):
    class Meta:
        model = BookTextPage
        fields = ["number", "html", "word_count"]
