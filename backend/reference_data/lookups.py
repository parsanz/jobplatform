from reference_data.codes import (
    ApplicationStatusCode,
    AuthProviderTypeCode,
    EmploymentTypeCode,
    JobStatusCode,
    UserRoleCode,
)
from reference_data import models as ref_models

_MODEL_BY_CODE = {
    UserRoleCode: ref_models.UserRole,
    ApplicationStatusCode: ref_models.ApplicationStatus,
    JobStatusCode: ref_models.JobStatus,
    EmploymentTypeCode: ref_models.EmploymentType,
    AuthProviderTypeCode: ref_models.AuthProviderType,
}


def get_reference_row(code_class, code: str):
    model = _MODEL_BY_CODE[code_class]
    return model.objects.get(code=code, is_active=True)


def get_user_role(code: str) -> ref_models.UserRole:
    return get_reference_row(UserRoleCode, code)


def get_application_status(code: str) -> ref_models.ApplicationStatus:
    return get_reference_row(ApplicationStatusCode, code)


def get_job_status(code: str) -> ref_models.JobStatus:
    return get_reference_row(JobStatusCode, code)


def get_employment_type(code: str) -> ref_models.EmploymentType | None:
    if not code:
        return None
    return get_reference_row(EmploymentTypeCode, code)


def get_auth_provider_type(code: str) -> ref_models.AuthProviderType:
    return get_reference_row(AuthProviderTypeCode, code)
