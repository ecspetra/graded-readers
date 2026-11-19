from typing import TYPE_CHECKING

from django.contrib.auth import logout
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserSerializer

if TYPE_CHECKING:
    from rest_framework.request import Request


class MeView(APIView):
    """
    GET    /api/users/me/  profile, free conversions left, statistics
    PATCH  /api/users/me/  {first_name?, last_name?}
    DELETE /api/users/me/  delete the account with all its books and words
    """

    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        return Response(UserSerializer(request.user).data)

    def patch(self, request: Request) -> Response:
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request: Request) -> Response:
        user = request.user
        logout(request)
        # Cascades to books, versions, reading states and vocabulary;
        # graded_readers.books.signals removes their files
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
