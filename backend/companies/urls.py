from django.urls import path

from companies import views

urlpatterns = [
    path("me/company/", views.MeCompanyView.as_view(), name="me-company"),
]
