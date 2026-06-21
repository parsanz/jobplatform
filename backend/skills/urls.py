from django.urls import path

from skills.views import SkillListView

urlpatterns = [
    path("skills/", SkillListView.as_view(), name="skill-list"),
]
