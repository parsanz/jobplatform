import secrets
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from accounts.models import PasswordResetToken, User

PASSWORD_RESET_SUCCESS_MESSAGE = (
    "If an account exists for that email, a reset link has been sent."
)


def _frontend_reset_url(token: str) -> str:
    base_url = settings.FRONTEND_URL.rstrip("/")
    return f"{base_url}/reset-password/confirm?token={token}"


def _send_reset_email(*, user: User, token: str) -> None:
    reset_url = _frontend_reset_url(token)
    subject = "Reset your JobPlatform password"
    message = (
        "You requested a password reset for your JobPlatform account.\n\n"
        f"Reset your password: {reset_url}\n\n"
        "This link expires in 24 hours and can only be used once.\n"
        "If you did not request this, you can ignore this email."
    )
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


def request_password_reset(*, email: str) -> None:
    normalized = email.strip().lower()
    user = User.objects.filter(email__iexact=normalized).first()
    if user is None:
        return

    PasswordResetToken.objects.filter(user=user, used_at__isnull=True).update(
        used_at=timezone.now()
    )

    token_value = secrets.token_urlsafe(32)
    PasswordResetToken.objects.create(
        user=user,
        token=token_value,
        expires_at=timezone.now() + timedelta(hours=24),
    )
    _send_reset_email(user=user, token=token_value)
