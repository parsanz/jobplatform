from django.urls import path

from accounts import views

urlpatterns = [
    path("auth/login/", views.LoginView.as_view(), name="auth-login"),
    path("auth/logout/", views.LogoutView.as_view(), name="auth-logout"),
    path(
        "auth/password-reset/",
        views.PasswordResetRequestView.as_view(),
        name="auth-password-reset",
    ),
    path(
        "auth/password-reset/confirm/",
        views.PasswordResetConfirmView.as_view(),
        name="auth-password-reset-confirm",
    ),
    path("auth/register/seeker/", views.SeekerRegisterView.as_view(), name="auth-register-seeker"),
    path("auth/register/employer/", views.EmployerRegisterView.as_view(), name="auth-register-employer"),
    path("auth/token/refresh/", views.RefreshView.as_view(), name="auth-token-refresh"),
    path("auth/me/", views.MeView.as_view(), name="auth-me"),
    path("auth/probe-seeker/", views.SeekerOnlyProbeView.as_view(), name="auth-probe-seeker"),
    path("auth/probe-employer/", views.EmployerOnlyProbeView.as_view(), name="auth-probe-employer"),
]
