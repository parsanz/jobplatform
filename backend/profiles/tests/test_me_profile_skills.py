from django.test import TestCase

from accounts.models import User, UserRole
from profiles.models import JobSeekerProfile, ProfileSkill
from profiles.tests.helpers import access_token_for
from skills.models import Skill


class MeProfileSkillsTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.profile = JobSeekerProfile.objects.create(
            user=self.seeker,
            full_name="Jane Doe",
        )
        self.skill_python, _ = Skill.objects.get_or_create(
            slug="python",
            defaults={"name_en": "Python", "name_fa": "پایتون"},
        )
        self.skill_react, _ = Skill.objects.get_or_create(
            slug="react",
            defaults={"name_en": "React", "name_fa": "ری‌اکت"},
        )

    def test_put_profile_skills_syncs_catalog_ids(self):
        token = access_token_for(self.seeker)
        response = self.client.put(
            "/api/v1/me/profile/skills/",
            {"skill_ids": [str(self.skill_python.id), str(self.skill_react.id)]},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body["skills"]), 2)
        self.assertEqual(ProfileSkill.objects.filter(profile=self.profile).count(), 2)

    def test_put_profile_skills_replaces_existing_selection(self):
        ProfileSkill.objects.create(profile=self.profile, skill=self.skill_python)
        token = access_token_for(self.seeker)
        response = self.client.put(
            "/api/v1/me/profile/skills/",
            {"skill_ids": [str(self.skill_react.id)]},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        slugs = [skill["slug"] for skill in response.json()["skills"]]
        self.assertEqual(slugs, ["react"])

    def test_put_profile_skills_rejects_invalid_ids(self):
        token = access_token_for(self.seeker)
        response = self.client.put(
            "/api/v1/me/profile/skills/",
            {"skill_ids": ["00000000-0000-0000-0000-000000000099"]},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)
