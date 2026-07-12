import uuid

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from accounts.managers import UserManager
from core.green_bank import GreenBankModel
from reference_data.codes import AuthProviderTypeCode, UserRoleCode


class User(AbstractBaseUser, PermissionsMixin, GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="user_id",
    )
    email = models.EmailField(unique=True)
    role = models.ForeignKey(
        "reference_data.UserRole",
        on_delete=models.PROTECT,
        db_column="user_role_id",
        related_name="users",
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    class Meta:
        db_table = "accounts.user"
        ordering = ["email"]

    def __str__(self) -> str:
        return self.email

    @property
    def role_code(self) -> str:
        return self.role.code


class PasswordResetToken(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="password_reset_token_id",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="password_reset_tokens",
        db_column="user_id",
    )
    token = models.CharField(max_length=64, unique=True, db_index=True)
    used_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()

    class Meta:
        db_table = "accounts.password_reset_token"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["token"], name="ix_password_reset_token__token"),
        ]

    def __str__(self) -> str:
        return f"reset:{self.user.email}"

    @property
    def is_valid(self) -> bool:
        return self.used_at is None and timezone.now() < self.expires_at

    def mark_used(self) -> None:
        self.used_at = timezone.now()
        self.save(update_fields=["used_at", "updated_at", "updated_by", "row_version"])


class AuthProvider(GreenBankModel):
    """Phase 2 SSO linkage — schema only in MVP; no OAuth routes yet (FR-29)."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="auth_provider_id",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="auth_providers",
        db_column="user_id",
    )
    provider = models.ForeignKey(
        "reference_data.AuthProviderType",
        on_delete=models.PROTECT,
        db_column="auth_provider_type_id",
        related_name="auth_providers",
    )
    provider_subject = models.CharField(max_length=255)

    class Meta:
        db_table = "accounts.auth_provider"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["provider", "provider_subject"],
                name="uq_auth_provider__provider_subject",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.provider.code}:{self.user.email}"


# Backward-compatible code constants for imports across the codebase.
UserRole = UserRoleCode
AuthProviderType = AuthProviderTypeCode
