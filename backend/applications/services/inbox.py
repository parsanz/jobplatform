from rest_framework.exceptions import NotFound

from applications.models import Application
from companies.models import Company
from jobs.models import Job


def get_employer_company(user) -> Company:
    try:
        return user.company
    except Company.DoesNotExist:
        raise NotFound("Company profile not found.") from None


def get_company_applications(*, company: Company, job_id=None, status=None):
    queryset = (
        Application.objects.filter(job__company=company)
        .select_related("job", "profile", "status")
        .order_by("-applied_at")
    )
    if job_id:
        queryset = queryset.filter(job_id=job_id)
    if status:
        queryset = queryset.filter(status__code=status)
    return queryset


def get_company_application(*, company: Company, application_id) -> Application:
    try:
        return Application.objects.select_related("job", "profile", "job__company").get(
            id=application_id,
            job__company=company,
        )
    except Application.DoesNotExist:
        raise NotFound("Application not found.") from None


def get_company_job(*, company: Company, job_id) -> Job:
    try:
        return Job.objects.get(id=job_id, company=company)
    except Job.DoesNotExist:
        raise NotFound("Job not found.") from None
