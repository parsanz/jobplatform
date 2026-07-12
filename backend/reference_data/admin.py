from django.contrib import admin

from reference_data import models

for model in (
    models.UserRole,
    models.ApplicationStatus,
    models.JobStatus,
    models.EmploymentType,
    models.AuthProviderType,
):
    admin.site.register(model)
