from django.urls import path

from jobs import views

urlpatterns = [
    path("jobs/", views.PublicJobListView.as_view(), name="public-jobs"),
    path("jobs/<uuid:job_id>/", views.PublicJobDetailView.as_view(), name="public-job-detail"),
    path("jobs/<uuid:job_id>/ai-match/", views.JobAiMatchView.as_view(), name="job-ai-match"),
    path("me/jobs/", views.MeJobListCreateView.as_view(), name="me-jobs"),
    path("me/jobs/<uuid:job_id>/", views.MeJobDetailView.as_view(), name="me-job-detail"),
]
