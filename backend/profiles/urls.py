from django.urls import path

from profiles import views

urlpatterns = [
    path("me/profile/", views.MeProfileView.as_view(), name="me-profile"),
    path("me/profile/skills/", views.MeProfileSkillsView.as_view(), name="me-profile-skills"),
    path("me/resume/", views.MeResumeUploadView.as_view(), name="me-resume-upload"),
    path("me/resume/download/", views.MeResumeDownloadView.as_view(), name="me-resume-download"),
]
