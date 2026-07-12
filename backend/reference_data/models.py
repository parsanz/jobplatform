from django.db import models


class UserRole(models.Model):
    user_role_id = models.AutoField(primary_key=True, db_column="user_role_id")
    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = "reference_data.user_role"
        ordering = ["display_order", "code"]

    def __str__(self) -> str:
        return self.code


class ApplicationStatus(models.Model):
    application_status_id = models.AutoField(primary_key=True, db_column="application_status_id")
    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = "reference_data.application_status"
        ordering = ["display_order", "code"]

    def __str__(self) -> str:
        return self.code


class JobStatus(models.Model):
    job_status_id = models.AutoField(primary_key=True, db_column="job_status_id")
    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = "reference_data.job_status"
        ordering = ["display_order", "code"]

    def __str__(self) -> str:
        return self.code


class EmploymentType(models.Model):
    employment_type_id = models.AutoField(primary_key=True, db_column="employment_type_id")
    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = "reference_data.employment_type"
        ordering = ["display_order", "code"]

    def __str__(self) -> str:
        return self.code


class AuthProviderType(models.Model):
    auth_provider_type_id = models.AutoField(primary_key=True, db_column="auth_provider_type_id")
    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        db_table = "reference_data.auth_provider_type"
        ordering = ["display_order", "code"]

    def __str__(self) -> str:
        return self.code
