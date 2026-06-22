from django.urls import path

from applications import views

urlpatterns = [
    path("jobs/<uuid:job_id>/apply/", views.JobApplyView.as_view(), name="job-apply"),
    path(
        "me/jobs/<uuid:job_id>/applications/",
        views.MeJobApplicationListView.as_view(),
        name="me-job-applications",
    ),
    path("me/applications/", views.MeApplicationListView.as_view(), name="me-applications"),
    path(
        "me/applications/<uuid:application_id>/status/",
        views.EmployerApplicationStatusUpdateView.as_view(),
        name="employer-application-status",
    ),
    path(
        "me/applications/<uuid:application_id>/resume/",
        views.EmployerApplicationResumeView.as_view(),
        name="employer-application-resume",
    ),
    path(
        "me/applications/<uuid:application_id>/",
        views.MeApplicationDetailView.as_view(),
        name="me-application-detail",
    ),
]
