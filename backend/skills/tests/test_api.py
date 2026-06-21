from django.test import TestCase

from skills.models import Skill


class SkillListApiTests(TestCase):
    def test_list_skills_is_public_and_paginated(self):
        response = self.client.get("/api/v1/skills/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIn("count", body)
        self.assertIn("next", body)
        self.assertIn("previous", body)
        self.assertIn("results", body)
        self.assertGreaterEqual(body["count"], 20)
        self.assertGreaterEqual(len(body["results"]), 20)

        first = body["results"][0]
        self.assertIn("id", first)
        self.assertIn("name_en", first)
        self.assertIn("name_fa", first)
        self.assertIn("slug", first)
        self.assertTrue(first["name_fa"])

    def test_list_skills_supports_page_size_query_param(self):
        response = self.client.get("/api/v1/skills/?page=1&page_size=5")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body["results"]), 5)
        self.assertEqual(body["count"], Skill.objects.count())

    def test_list_skills_ordered_by_name_en(self):
        response = self.client.get("/api/v1/skills/?page_size=100")
        names = [item["name_en"] for item in response.json()["results"]]
        expected = list(Skill.objects.order_by("name_en").values_list("name_en", flat=True))
        self.assertEqual(names, expected)

    def test_seed_includes_bilingual_labels(self):
        python = Skill.objects.get(slug="python")
        self.assertEqual(python.name_en, "Python")
        self.assertEqual(python.name_fa, "پایتون")
