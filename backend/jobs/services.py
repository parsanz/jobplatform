from django.db import transaction
from django.db.models import Q, QuerySet
from django.utils import timezone

from companies.models import Company
from jobs.models import Job, JobSkill, JobStatus
from reference_data.lookups import get_employment_type, get_job_status
from skills.models import Skill


def create_job(
    *,
    company: Company,
    title: str,
    description_md: str,
    location: str = "",
    employment_type: str = "",
    skill_ids: list,
) -> Job:
    with transaction.atomic():
        job = Job.objects.create(
            company=company,
            title=title.strip(),
            description_md=description_md.strip(),
            location=location.strip(),
            employment_type=get_employment_type(employment_type) if employment_type else None,
            status=get_job_status(JobStatus.OPEN),
            published_at=timezone.now(),
        )
        skills = list(Skill.objects.filter(id__in=skill_ids))
        JobSkill.objects.bulk_create(
            [JobSkill(job=job, skill=skill) for skill in skills],
            ignore_conflicts=True,
        )
    return job


def update_job(
    *,
    job: Job,
    title: str | None = None,
    description_md: str | None = None,
    location: str | None = None,
    employment_type: str | None = None,
    status: str | None = None,
    skill_ids: list | None = None,
) -> Job:
    with transaction.atomic():
        if title is not None:
            job.title = title.strip()
        if description_md is not None:
            job.description_md = description_md.strip()
        if location is not None:
            job.location = location.strip()
        if employment_type is not None:
            job.employment_type = get_employment_type(employment_type) if employment_type else None
        if status is not None:
            job.status = get_job_status(status)
        job.save()

        if skill_ids is not None:
            JobSkill.objects.filter(job=job).exclude(skill_id__in=skill_ids).delete()
            existing_skill_ids = set(
                JobSkill.objects.filter(job=job).values_list("skill_id", flat=True)
            )
            new_skill_ids = [skill_id for skill_id in skill_ids if skill_id not in existing_skill_ids]
            skills = list(Skill.objects.filter(id__in=new_skill_ids))
            JobSkill.objects.bulk_create(
                [JobSkill(job=job, skill=skill) for skill in skills],
                ignore_conflicts=True,
            )
    return job


def get_public_jobs_queryset(
    *,
    q: str | None = None,
    location: str | None = None,
    skill_id: str | None = None,
    company_id: str | None = None,
) -> QuerySet[Job]:
    queryset = (
        Job.objects.filter(status__code=JobStatus.OPEN)
        .select_related("company", "status", "employment_type")
        .prefetch_related("job_skills__skill")
    )

    if q:
        normalized = q.strip()
        if normalized:
            queryset = queryset.filter(
                Q(title__icontains=normalized) | Q(description_md__icontains=normalized)
            )

    if location:
        normalized = location.strip()
        if normalized:
            queryset = queryset.filter(location__icontains=normalized)

    if skill_id:
        queryset = queryset.filter(job_skills__skill_id=skill_id)

    if company_id:
        queryset = queryset.filter(company_id=company_id)

    return queryset.distinct().order_by("-published_at", "-created_at")
