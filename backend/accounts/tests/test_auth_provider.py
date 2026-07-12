from django.db import IntegrityError, transaction
from django.test import TestCase

from accounts.models import AuthProvider, AuthProviderType, User, UserRole
from reference_data.lookups import get_auth_provider_type


class AuthProviderModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="user@example.com",
            password="StrongPass123!",
            role=UserRole.JOB_SEEKER,
        )

    def test_auth_provider_model_fields(self):
        link = AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.GOOGLE),
            provider_subject="google-subject-123",
        )
        self.assertEqual(link.user, self.user)
        self.assertEqual(link.provider.code, AuthProviderType.GOOGLE)
        self.assertEqual(link.provider_subject, "google-subject-123")
        self.assertIsNotNone(link.created_at)

    def test_user_can_link_multiple_providers(self):
        AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.GOOGLE),
            provider_subject="google-subject-123",
        )
        AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.LINKEDIN),
            provider_subject="linkedin-subject-456",
        )
        self.assertEqual(self.user.auth_providers.count(), 2)

    def test_provider_subject_unique_per_provider(self):
        AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.GOOGLE),
            provider_subject="shared-subject",
        )
        other_user = User.objects.create_user(
            email="other@example.com",
            password="StrongPass123!",
            role=UserRole.EMPLOYER,
        )
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                AuthProvider.objects.create(
                    user=other_user,
                    provider=get_auth_provider_type(AuthProviderType.GOOGLE),
                    provider_subject="shared-subject",
                )

    def test_same_subject_allowed_across_different_providers(self):
        AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.GOOGLE),
            provider_subject="shared-subject",
        )
        AuthProvider.objects.create(
            user=self.user,
            provider=get_auth_provider_type(AuthProviderType.LINKEDIN),
            provider_subject="shared-subject",
        )
        self.assertEqual(AuthProvider.objects.filter(provider_subject="shared-subject").count(), 2)

    def test_email_password_user_has_no_auth_providers_by_default(self):
        self.assertEqual(self.user.auth_providers.count(), 0)
