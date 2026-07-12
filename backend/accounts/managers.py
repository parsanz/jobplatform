from django.contrib.auth.base_user import BaseUserManager

from reference_data.lookups import get_user_role


class UserManager(BaseUserManager):
    def get_queryset(self):
        return super().get_queryset().filter(is_deleted=False)

    def create_user(self, email, password=None, role="job_seeker", **extra_fields):
        if not email:
            raise ValueError("Email is required")
        if password is None or not str(password).strip():
            raise ValueError("Password is required")
        email = self.normalize_email(email)
        if isinstance(role, str):
            role = get_user_role(role)
        user = self.model(email=email, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "employer")

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)
