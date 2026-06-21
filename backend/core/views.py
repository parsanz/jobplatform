from django.conf import settings
from django.db import connection
from django.db.utils import DatabaseError
from django.http import Http404
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import serializers, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.schemas import ApiV1RootSerializer, HealthErrorSerializer, HealthOkSerializer


class ApiV1RootView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        tags=["System"],
        summary="API v1 root",
        responses={200: ApiV1RootSerializer},
    )
    def get(self, request):
        return Response({"api": "v1", "status": "ok"})


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        tags=["System"],
        summary="Health check",
        description="Public probe for load balancers. Returns 503 when the database is unreachable.",
        responses={
            200: HealthOkSerializer,
            503: HealthErrorSerializer,
        },
    )
    def get(self, request):
        try:
            connection.ensure_connection()
        except DatabaseError:
            return Response(
                {"status": "error", "database": "unavailable"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response({"status": "ok", "database": "ok"})


class DebugOnlyMixin:
    """Test-only endpoints; return 404 when DEBUG is False."""

    def dispatch(self, request, *args, **kwargs):
        if not settings.DEBUG:
            raise Http404()
        return super().dispatch(request, *args, **kwargs)


class ValidationProbeSerializer(serializers.Serializer):
    email = serializers.EmailField()


@extend_schema(exclude=True)
class ValidationProbeView(DebugOnlyMixin, APIView):
    """POST with empty body to trigger validation_error in tests."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ValidationProbeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response({"ok": True}, status=status.HTTP_200_OK)


@extend_schema(exclude=True)
class NotFoundProbeView(DebugOnlyMixin, APIView):
    """Raises NotFound for exception-handler integration tests."""

    permission_classes = [AllowAny]

    def get(self, request):
        raise NotFound()


@extend_schema(exclude=True)
class PermissionDeniedProbeView(DebugOnlyMixin, APIView):
    """Raises PermissionDenied for exception-handler integration tests."""

    permission_classes = [AllowAny]

    def get(self, request):
        raise PermissionDenied()
