from django.test import TestCase

from jobs.tests.public_helpers import PublicJobTestMixin


class PublicJobSearchTests(PublicJobTestMixin, TestCase):
    def setUp(self):
        super().setUp()
        self.backend_job = self.create_job(
            title="Backend Developer",
            description_md="Build APIs with Django",
            location="Tehran",
            skill=self.skill_python,
        )
        self.frontend_job = self.create_job(
            title="Frontend Engineer",
            description_md="Build React interfaces",
            location="Isfahan",
            skill=self.skill_react,
        )

    def test_search_by_title_is_case_insensitive(self):
        response = self.client.get("/api/v1/jobs/?q=backend")
        titles = [item["title"] for item in response.json()["results"]]
        self.assertEqual(titles, ["Backend Developer"])

    def test_search_by_description_is_case_insensitive(self):
        response = self.client.get("/api/v1/jobs/?q=REACT")
        titles = [item["title"] for item in response.json()["results"]]
        self.assertEqual(titles, ["Frontend Engineer"])

    def test_filter_by_location(self):
        response = self.client.get("/api/v1/jobs/?location=isfahan")
        titles = [item["title"] for item in response.json()["results"]]
        self.assertEqual(titles, ["Frontend Engineer"])

    def test_filter_by_skill_id(self):
        response = self.client.get(f"/api/v1/jobs/?skill_id={self.skill_python.id}")
        titles = [item["title"] for item in response.json()["results"]]
        self.assertEqual(titles, ["Backend Developer"])

    def test_empty_search_returns_paginated_open_jobs(self):
        response = self.client.get("/api/v1/jobs/?q=")
        body = response.json()
        self.assertEqual(body["count"], 2)
        self.assertEqual(len(body["results"]), 2)
