from rest_framework import serializers

from accounts.constants import EMAIL_ALREADY_REGISTERED_MESSAGE
from accounts.models import User


def validate_registration_email(value: str) -> str:
    normalized = value.strip().lower()
    if User.objects.filter(email__iexact=normalized).exists():
        raise serializers.ValidationError(EMAIL_ALREADY_REGISTERED_MESSAGE)
    return normalized
