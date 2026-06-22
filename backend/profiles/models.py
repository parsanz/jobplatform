import uuid

from django.conf import settings
from django.db import models

from skills.models import Skill


class JobSeekerProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="job_seeker_profile",
    )
    full_name = models.CharField(max_length=255)
    headline = models.CharField(max_length=255, blank=True, default="")
    location = models.CharField(max_length=255, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name


class ProfileSkill(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(
        JobSeekerProfile,
        on_delete=models.CASCADE,
        related_name="profile_skills",
    )
    skill = models.ForeignKey(Skill, on_delete=models.PROTECT, related_name="profile_skills")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["profile", "skill"],
                name="profiles_profileskill_profile_skill_uniq",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.profile.full_name}:{self.skill.name_en}"


def resume_upload_to(instance, filename: str) -> str:
    return f"resumes/{instance.profile_id}/{uuid.uuid4()}.pdf"


class Resume(models.Model):
    MAX_SIZE_BYTES = 5_242_880

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.OneToOneField(
        JobSeekerProfile,
        on_delete=models.CASCADE,
        related_name="resume",
    )
    file = models.FileField(upload_to=resume_upload_to)
    original_filename = models.CharField(max_length=255)
    size_bytes = models.PositiveIntegerField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.original_filename
