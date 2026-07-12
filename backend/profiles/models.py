import uuid

from django.conf import settings
from django.db import models

from core.green_bank import GreenBankModel
from skills.models import Skill


class JobSeekerProfile(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="job_seeker_profile_id",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="job_seeker_profile",
        db_column="user_id",
    )
    full_name = models.CharField(max_length=255)
    headline = models.CharField(max_length=255, blank=True, default="")
    location = models.CharField(max_length=255, blank=True, default="")
    bio = models.TextField(blank=True, default="")

    class Meta:
        db_table = "profiles.job_seeker_profile"
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name


class ProfileSkill(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="profile_skill_id",
    )
    profile = models.ForeignKey(
        JobSeekerProfile,
        on_delete=models.CASCADE,
        related_name="profile_skills",
        db_column="job_seeker_profile_id",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.PROTECT,
        related_name="profile_skills",
        db_column="skill_id",
    )

    class Meta:
        db_table = "profiles.profile_skill"
        constraints = [
            models.UniqueConstraint(
                fields=["profile", "skill"],
                name="uq_profile_skill__profile_skill",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.profile.full_name}:{self.skill.name_en}"


def resume_upload_to(instance, filename: str) -> str:
    return f"resumes/{instance.profile_id}/{uuid.uuid4()}.pdf"


class Resume(GreenBankModel):
    MAX_SIZE_BYTES = 5_242_880

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="resume_id",
    )
    profile = models.OneToOneField(
        JobSeekerProfile,
        on_delete=models.CASCADE,
        related_name="resume",
        db_column="job_seeker_profile_id",
    )
    file = models.FileField(upload_to=resume_upload_to)
    original_filename = models.CharField(max_length=255)
    size_bytes = models.PositiveIntegerField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "profiles.resume"

    def __str__(self) -> str:
        return self.original_filename
