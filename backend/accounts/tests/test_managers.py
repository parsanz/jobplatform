from django.test import TestCase

from accounts.models import User, UserRole


class UserManagerTests(TestCase):
    def test_create_user_requires_password(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(
                email="nopass@example.com",
                password="",
                role=UserRole.JOB_SEEKER,
            )
