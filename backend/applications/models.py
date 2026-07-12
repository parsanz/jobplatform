import uuid

from django.conf import settings
from django.db import models

from core.green_bank import GreenBankModel
from jobs.models import Job
from profiles.models import JobSeekerProfile
from reference_data.codes import ApplicationStatusCode


class Application(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="application_id",
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="applications",
        db_column="job_id",
    )
    profile = models.ForeignKey(
        JobSeekerProfile,
        on_delete=models.CASCADE,
        related_name="applications",
        db_column="job_seeker_profile_id",
    )
    status = models.ForeignKey(
        "reference_data.ApplicationStatus",
        on_delete=models.PROTECT,
        related_name="applications",
        db_column="application_status_id",
    )
    snapshot = models.JSONField()
    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "applications.application"
        constraints = [
            models.UniqueConstraint(
                fields=["job", "profile"],
                name="uq_application__job_profile",
            ),
        ]
        ordering = ["-applied_at"]

    def __str__(self) -> str:
        return f"{self.profile.full_name} -> {self.job.title}"

    @property
    def status_code(self) -> str:
        return self.status.code


class ApplicationStatusHistory(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="application_status_history_id",
    )
    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name="status_history",
        db_column="application_id",
    )
    from_status = models.ForeignKey(
        "reference_data.ApplicationStatus",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="history_from",
        db_column="from_application_status_id",
    )
    to_status = models.ForeignKey(
        "reference_data.ApplicationStatus",
        on_delete=models.PROTECT,
        related_name="history_to",
        db_column="to_application_status_id",
    )
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="application_status_changes",
        db_column="changed_by_user_id",
    )
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "applications.application_status_history"
        ordering = ["changed_at"]

    def __str__(self) -> str:
        from_code = self.from_status.code if self.from_status_id else ""
        return f"{self.application_id}: {from_code} -> {self.to_status.code}"


ApplicationStatus = ApplicationStatusCode
