from rest_framework import serializers

from graded_readers.books.models import Book


class BookSerializer(serializers.ModelSerializer[Book]):
    class Meta:
        model = Book
        fields = ["id", "title", "description", "language", "publisher", "publish_date", "copyright", "tags", "authors", "isbn", "original_file", "cover", "created_at", "updated_at"]
