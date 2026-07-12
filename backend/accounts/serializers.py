from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError
from django.utils import timezone
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from accounts.constants import EMAIL_ALREADY_REGISTERED_MESSAGE
from accounts.models import PasswordResetToken, User, UserRole
from accounts.services.password_reset import PASSWORD_RESET_SUCCESS_MESSAGE, request_password_reset
from accounts.services.registration import register_employer, register_job_seeker
from accounts.validators import validate_registration_email
from reference_data.lookups import get_user_role


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["role"] = user.role_code
        return token

    def validate(self, attrs):
        try:
            data = super().validate(attrs)
        except AuthenticationFailed:
            raise AuthenticationFailed("Invalid email or password.") from None

        user = self.user
        data["user"] = {
            "id": str(user.id),
            "email": user.email,
            "role": user.role_code,
        }
        return data


class RegisterSerializer(serializers.Serializer):
    """Reserved for Epic 2 registration endpoints — not exposed in Story 1.4."""

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=UserRole.choices())

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def create(self, validated_data):
        try:
            return User.objects.create_user(
                email=validated_data["email"],
                password=validated_data["password"],
                role=validated_data["role"],
            )
        except IntegrityError:
            raise serializers.ValidationError(
                {"email": "A user with this email already exists."}
            ) from None


class SeekerRegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    full_name = serializers.CharField(max_length=255)

    def validate_email(self, value):
        return validate_registration_email(value)

    def validate_full_name(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Full name is required.")
        return normalized

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )

        candidate = User(email=attrs["email"], role=get_user_role(UserRole.JOB_SEEKER))
        try:
            validate_password(attrs["password"], candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from exc

        return attrs

    def create(self, validated_data):
        try:
            return register_job_seeker(
                email=validated_data["email"],
                password=validated_data["password"],
                full_name=validated_data["full_name"],
            )
        except IntegrityError:
            raise serializers.ValidationError(
                {"email": EMAIL_ALREADY_REGISTERED_MESSAGE}
            ) from None


class UserSummarySerializer(serializers.Serializer):
    id = serializers.UUIDField()
    email = serializers.EmailField()
    role = serializers.CharField()


class TokenPairResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()


class LoginResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSummarySerializer()


class MeResponseSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    email = serializers.EmailField()
    role = serializers.CharField()


class SeekerProfileSummarySerializer(serializers.Serializer):
    full_name = serializers.CharField()


class SeekerRegisterRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8)
    password_confirm = serializers.CharField(min_length=8)
    full_name = serializers.CharField(max_length=255)


class SeekerRegisterResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSummarySerializer()
    profile = SeekerProfileSummarySerializer()


class EmployerRegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    company_name = serializers.CharField(max_length=255)

    def validate_email(self, value):
        return validate_registration_email(value)

    def validate_company_name(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Company name is required.")
        return normalized

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )

        candidate = User(email=attrs["email"], role=get_user_role(UserRole.EMPLOYER))
        try:
            validate_password(attrs["password"], candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from exc

        return attrs

    def create(self, validated_data):
        try:
            return register_employer(
                email=validated_data["email"],
                password=validated_data["password"],
                company_name=validated_data["company_name"],
            )
        except IntegrityError:
            raise serializers.ValidationError(
                {"email": EMAIL_ALREADY_REGISTERED_MESSAGE}
            ) from None


class CompanySummarySerializer(serializers.Serializer):
    name = serializers.CharField()


class EmployerRegisterRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8)
    password_confirm = serializers.CharField(min_length=8)
    company_name = serializers.CharField(max_length=255)


class EmployerRegisterResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSummarySerializer()
    company = CompanySummarySerializer()


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def save(self, **kwargs):
        request_password_reset(email=self.validated_data["email"])
        return PASSWORD_RESET_SUCCESS_MESSAGE


class PasswordResetRequestResponseSerializer(serializers.Serializer):
    message = serializers.CharField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )

        reset_token = (
            PasswordResetToken.objects.select_related("user")
            .filter(token=attrs["token"].strip())
            .first()
        )
        if reset_token is None or not reset_token.is_valid:
            raise serializers.ValidationError(
                {"token": "Invalid or expired reset token."}
            )

        user = reset_token.user
        try:
            validate_password(attrs["password"], user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from exc

        attrs["reset_token"] = reset_token
        return attrs

    def save(self, **kwargs):
        reset_token = self.validated_data["reset_token"]
        user = reset_token.user
        user.set_password(self.validated_data["password"])
        user.save(update_fields=["password"])
        reset_token.mark_used()
        PasswordResetToken.objects.filter(user=user, used_at__isnull=True).exclude(
            pk=reset_token.pk
        ).update(used_at=timezone.now())
        return user


class PasswordResetConfirmResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
