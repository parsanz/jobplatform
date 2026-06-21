from django.urls import path

from jobs import views

urlpatterns = [
    path("me/jobs/", views.MeJobListCreateView.as_view(), name="me-jobs"),
    path("me/jobs/<uuid:job_id>/", views.MeJobDetailView.as_view(), name="me-job-detail"),
]
