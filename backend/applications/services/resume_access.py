from rest_framework.exceptions import NotFound

from applications.services.inbox import get_company_application, get_employer_company
from profiles.models import Resume


def get_resume_for_application(*, user, application_id) -> Resume:
    company = get_employer_company(user)
    application = get_company_application(company=company, application_id=application_id)
    try:
        return application.profile.resume
    except Resume.DoesNotExist:
        raise NotFound("Resume not found.") from None
