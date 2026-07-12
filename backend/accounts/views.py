from drf_spectacular.utils import OpenApiResponse, extend_schema, extend_schema_view
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.serializers import (
    CustomTokenObtainPairSerializer,
    EmployerRegisterRequestSerializer,
    EmployerRegisterResponseSerializer,
    EmployerRegisterSerializer,
    LoginResponseSerializer,
    MeResponseSerializer,
    PasswordResetConfirmResponseSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestResponseSerializer,
    PasswordResetRequestSerializer,
    SeekerRegisterRequestSerializer,
    SeekerRegisterResponseSerializer,
    SeekerRegisterSerializer,
    TokenPairResponseSerializer,
)
from accounts.services.password_reset import PASSWORD_RESET_SUCCESS_MESSAGE
from core.permissions import IsEmployer, IsJobSeeker
from core.throttling import AuthRateThrottle, PasswordResetRateThrottle


@extend_schema_view(
    post=extend_schema(
        tags=["Auth"],
        summary="Login",
        description="Obtain JWT access and refresh tokens using email and password.",
        request=CustomTokenObtainPairSerializer,
        responses={200: LoginResponseSerializer, 429: OpenApiResponse(description="Rate limit exceeded")},
    ),
)
class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer
    throttle_classes = [AuthRateThrottle]
    throttle_scope = "auth"


@extend_schema(
    tags=["Auth"],
    summary="Logout",
    description="End the current session. Client should discard stored tokens.",
    responses={204: OpenApiResponse(description="Logged out")},
)
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema_view(
    post=extend_schema(
        tags=["Auth"],
        summary="Refresh access token",
        description="Exchange a valid refresh token for a new access token (refresh rotated when enabled).",
        responses={200: TokenPairResponseSerializer},
    ),
)
class RefreshView(TokenRefreshView):
    permission_classes = [AllowAny]


@extend_schema(
    tags=["Auth"],
    summary="Current user",
    description="Return the authenticated user. Requires `Authorization: Bearer <access>`.",
    responses={
        200: MeResponseSerializer,
        401: OpenApiResponse(description="Missing or invalid token"),
    },
)
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response(
            {
                "id": str(user.id),
                "email": user.email,
                "role": user.role_code,
            }
        )


@extend_schema(
    tags=["Auth"],
    summary="Register job seeker",
    description=(
        "Create a job seeker account with email, password, and full name. "
        "Returns JWT tokens on success."
    ),
    request=SeekerRegisterRequestSerializer,
    responses={
        201: SeekerRegisterResponseSerializer,
        400: OpenApiResponse(description="Validation error"),
    },
)
class SeekerRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SeekerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, profile = serializer.save()
        refresh = CustomTokenObtainPairSerializer.get_token(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "role": user.role_code,
                },
                "profile": {
                    "full_name": profile.full_name,
                },
            },
            status=status.HTTP_201_CREATED,
        )


@extend_schema(
    tags=["Auth"],
    summary="Register employer",
    description=(
        "Create an employer account with email, password, and company name. "
        "Returns JWT tokens on success."
    ),
    request=EmployerRegisterRequestSerializer,
    responses={
        201: EmployerRegisterResponseSerializer,
        400: OpenApiResponse(description="Validation error"),
    },
)
class EmployerRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EmployerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, company = serializer.save()
        refresh = CustomTokenObtainPairSerializer.get_token(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "role": user.role_code,
                },
                "company": {
                    "name": company.name,
                },
            },
            status=status.HTTP_201_CREATED,
        )


@extend_schema(
    tags=["Auth"],
    summary="Request password reset",
    description=(
        "Request a password reset email. Always returns the same success message "
        "whether or not the email is registered."
    ),
    request=PasswordResetRequestSerializer,
    responses={
        200: PasswordResetRequestResponseSerializer,
        429: OpenApiResponse(description="Rate limit exceeded"),
    },
)
class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [PasswordResetRateThrottle]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": PASSWORD_RESET_SUCCESS_MESSAGE},
            status=status.HTTP_200_OK,
        )


@extend_schema(
    tags=["Auth"],
    summary="Confirm password reset",
    description="Set a new password using a valid single-use reset token.",
    request=PasswordResetConfirmSerializer,
    responses={
        200: PasswordResetConfirmResponseSerializer,
        400: OpenApiResponse(description="Validation error"),
    },
)
class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "Password updated successfully."},
            status=status.HTTP_200_OK,
        )


@extend_schema(exclude=True)
class SeekerOnlyProbeView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    def get(self, request):
        return Response({"ok": True, "role": request.user.role_code})


@extend_schema(exclude=True)
class EmployerOnlyProbeView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    def get(self, request):
        return Response({"ok": True, "role": request.user.role_code})
