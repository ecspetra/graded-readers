from rest_framework import serializers

from graded_readers.books.api.content_views import visible_books
from graded_readers.books.languages import Language
from graded_readers.books.models import Book
from graded_readers.vocabulary.models import VocabularyItem


class VocabularyItemSerializer(serializers.ModelSerializer[VocabularyItem]):
    # Queryset depends on the user, so the real one is set in __init__
    book = serializers.PrimaryKeyRelatedField(
        queryset=Book.objects.none(),
        required=False,
        allow_null=True,
    )
    # Optional when a book is given: then it is taken from the book
    language = serializers.ChoiceField(choices=Language.choices, required=False)
    book_title = serializers.SerializerMethodField()

    class Meta:
        model = VocabularyItem
        fields = [
            "id",
            "word",
            "usage_example",
            "language",
            "book",
            "book_title",
            "created_at",
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get("request")
        if request is not None:
            # Only the user's own books and public ones; any other id gives 400
            self.fields["book"].queryset = visible_books(request.user)

    def get_book_title(self, obj: VocabularyItem) -> str | None:
        return obj.book.title if obj.book else None

    def validate_word(self, value: str) -> str:
        value = value.strip()
        if not value:
            msg = "Word cannot be empty."
            raise serializers.ValidationError(msg)
        return value

    def validate(self, attrs):
        user = self.context["request"].user
        book = attrs.get("book")
        language = attrs.get("language")

        if book is not None:
            if language is None:
                language = attrs["language"] = book.language
            elif language != book.language:
                raise serializers.ValidationError(
                    {"language": "Language must match the book's language."},
                )
        elif language is None:
            raise serializers.ValidationError(
                {"language": "Language is required when no book is given."},
            )

        if VocabularyItem.objects.filter(
            user=user,
            word__iexact=attrs["word"],
            language=language,
        ).exists():
            raise serializers.ValidationError(
                {"word": "This word is already in your vocabulary."},
            )

        return attrs
