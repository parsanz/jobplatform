from django.urls import include, path

from core import views

urlpatterns = [
    path("", views.ApiV1RootView.as_view(), name="api-v1-root"),
    path("health/", views.HealthCheckView.as_view(), name="health-check"),
    path("", include("skills.urls")),
    path("", include("accounts.urls")),
    path("", include("companies.urls")),
    path("", include("profiles.urls")),
    path("", include("applications.urls")),
    path("", include("jobs.urls")),
    path(
        "validation-probe/",
        views.ValidationProbeView.as_view(),
        name="validation-probe",
    ),
    path(
        "not-found-probe/",
        views.NotFoundProbeView.as_view(),
        name="not-found-probe",
    ),
    path(
        "permission-denied-probe/",
        views.PermissionDeniedProbeView.as_view(),
        name="permission-denied-probe",
    ),
]
