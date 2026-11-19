from rest_framework import serializers

from graded_readers.users.models import User


class UserSerializer(serializers.ModelSerializer[User]):
    """The signed-in user: profile, free conversions and reading statistics."""

    conversions_limit = serializers.IntegerField(read_only=True)
    conversions_left = serializers.IntegerField(read_only=True)
    books_finished = serializers.SerializerMethodField()
    words_saved = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "conversions_limit",
            "conversions_used",
            "conversions_left",
            "books_finished",
            "words_saved",
        ]
        # Email changes go through allauth (they need verification)
        read_only_fields = ["id", "email", "conversions_used"]

    def get_books_finished(self, user: User) -> int:
        return user.reading_states.filter(finished_at__isnull=False).count()

    def get_words_saved(self, user: User) -> int:
        return user.vocabulary_items.count()
