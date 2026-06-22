import os

from django.core.files.uploadedfile import UploadedFile
from django.db import transaction

from profiles.models import JobSeekerProfile, ProfileSkill, Resume
from skills.models import Skill


def get_job_seeker_profile(user) -> JobSeekerProfile:
    return JobSeekerProfile.objects.prefetch_related("profile_skills__skill").get(user=user)


def ensure_job_seeker_profile(user) -> JobSeekerProfile:
    JobSeekerProfile.objects.get_or_create(
        user=user,
        defaults={"full_name": user.email.split("@", 1)[0]},
    )
    return get_job_seeker_profile(user)


def sync_profile_skills(profile: JobSeekerProfile, skill_ids: list) -> JobSeekerProfile:
    unique_ids = list(dict.fromkeys(skill_ids))
    found = set(Skill.objects.filter(id__in=unique_ids).values_list("id", flat=True))
    missing = [str(skill_id) for skill_id in unique_ids if skill_id not in found]
    if missing:
        raise ValueError(f"Unknown skill IDs: {', '.join(missing)}")

    with transaction.atomic():
        ProfileSkill.objects.filter(profile=profile).exclude(skill_id__in=unique_ids).delete()
        existing_skill_ids = set(
            ProfileSkill.objects.filter(profile=profile).values_list("skill_id", flat=True)
        )
        new_skill_ids = [skill_id for skill_id in unique_ids if skill_id not in existing_skill_ids]
        ProfileSkill.objects.bulk_create(
            [
                ProfileSkill(profile=profile, skill_id=skill_id)
                for skill_id in new_skill_ids
            ],
            ignore_conflicts=True,
        )

    return get_job_seeker_profile(profile.user)


def validate_resume_file(uploaded_file: UploadedFile) -> None:
    if uploaded_file.size > Resume.MAX_SIZE_BYTES:
        raise ValueError("Resume file must be 5 MB or smaller.")

    filename = uploaded_file.name.lower()
    if not filename.endswith(".pdf"):
        raise ValueError("Only PDF resumes are supported.")

    content_type = getattr(uploaded_file, "content_type", "") or ""
    if content_type and content_type not in {"application/pdf", "application/x-pdf"}:
        raise ValueError("Only PDF resumes are supported.")


def save_resume(profile: JobSeekerProfile, uploaded_file: UploadedFile) -> Resume:
    validate_resume_file(uploaded_file)

    with transaction.atomic():
        existing = Resume.objects.filter(profile=profile).first()
        if existing:
            if existing.file:
                existing.file.delete(save=False)
            existing.delete()

        resume = Resume.objects.create(
            profile=profile,
            file=uploaded_file,
            original_filename=os.path.basename(uploaded_file.name),
            size_bytes=uploaded_file.size,
        )

    return resume
