import uuid

from django.db import models

from companies.models import Company
from core.green_bank import GreenBankModel
from reference_data.codes import EmploymentTypeCode, JobStatusCode
from skills.models import Skill


class Job(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="job_id",
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="jobs",
        db_column="company_id",
    )
    title = models.CharField(max_length=255)
    description_md = models.TextField()
    location = models.CharField(max_length=255, blank=True, default="")
    employment_type = models.ForeignKey(
        "reference_data.EmploymentType",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="jobs",
        db_column="employment_type_id",
    )
    status = models.ForeignKey(
        "reference_data.JobStatus",
        on_delete=models.PROTECT,
        related_name="jobs",
        db_column="job_status_id",
    )
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "jobs.job"
        ordering = ["-published_at", "-created_at"]

    def __str__(self) -> str:
        return self.title

    @property
    def employment_type_code(self) -> str:
        return self.employment_type.code if self.employment_type_id else ""

    @property
    def status_code(self) -> str:
        return self.status.code


class JobSkill(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="job_skill_id",
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="job_skills",
        db_column="job_id",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.PROTECT,
        related_name="job_skills",
        db_column="skill_id",
    )

    class Meta:
        db_table = "jobs.job_skill"
        constraints = [
            models.UniqueConstraint(
                fields=["job", "skill"],
                name="uq_job_skill__job_skill",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.job.title}:{self.skill.name_en}"


JobStatus = JobStatusCode
EmploymentType = EmploymentTypeCode
