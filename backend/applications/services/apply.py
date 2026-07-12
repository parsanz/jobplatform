from django.db import transaction

from applications.models import Application, ApplicationStatus, ApplicationStatusHistory
from jobs.models import Job, JobStatus
from profiles.models import JobSeekerProfile, Resume
from profiles.services import ensure_job_seeker_profile
from reference_data.lookups import get_application_status


class ApplyError(Exception):
    def __init__(self, code: str, message: str):
        self.code = code
        self.message = message
        super().__init__(message)


def get_apply_gate_issues(profile: JobSeekerProfile) -> list[dict[str, str]]:
    issues: list[dict[str, str]] = []

    if not profile.full_name.strip():
        issues.append({"field": "full_name", "message": "Full name is required."})

    if not profile.profile_skills.exists():
        issues.append({"field": "skills", "message": "At least one skill is required."})

    if not Resume.objects.filter(profile=profile).exists():
        issues.append({"field": "resume", "message": "A resume upload is required."})

    return issues


def build_application_snapshot(profile: JobSeekerProfile) -> dict:
    resume_data = None
    try:
        resume = profile.resume
        resume_data = {
            "id": str(resume.id),
            "original_filename": resume.original_filename,
        }
    except Resume.DoesNotExist:
        resume_data = None

    return {
        "full_name": profile.full_name,
        "headline": profile.headline,
        "location": profile.location,
        "bio": profile.bio,
        "skills": [
            {
                "id": str(profile_skill.skill_id),
                "name_en": profile_skill.skill.name_en,
                "name_fa": profile_skill.skill.name_fa,
                "slug": profile_skill.skill.slug,
            }
            for profile_skill in profile.profile_skills.select_related("skill")
        ],
        "resume": resume_data,
    }


def apply_to_job(*, user, job_id) -> Application:
    profile = ensure_job_seeker_profile(user)

    try:
        job = Job.objects.select_related("company", "status").get(id=job_id)
    except Job.DoesNotExist:
        raise ApplyError("job_not_found", "Job not found.") from None

    if job.status_code != JobStatus.OPEN:
        raise ApplyError("job_closed", "This job is no longer accepting applications.")

    if Application.objects.filter(job=job, profile=profile).exists():
        raise ApplyError("already_applied", "You have already applied to this job.")

    gate_issues = get_apply_gate_issues(profile)
    if gate_issues:
        raise ApplyError("profile_incomplete", "Complete your profile before applying.")

    snapshot = build_application_snapshot(profile)
    applied_status = get_application_status(ApplicationStatus.APPLIED)

    with transaction.atomic():
        application = Application.objects.create(
            job=job,
            profile=profile,
            status=applied_status,
            snapshot=snapshot,
        )
        ApplicationStatusHistory.objects.create(
            application=application,
            from_status=None,
            to_status=applied_status,
            changed_by=user,
        )

    return application
