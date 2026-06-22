from django.test import TestCase

from jobs.models import JobStatus
from jobs.tests.public_helpers import PublicJobTestMixin


class PublicJobListTests(PublicJobTestMixin, TestCase):
    def setUp(self):
        super().setUp()
        self.open_job = self.create_job(title="Backend Developer")
        self.closed_job = self.create_job(
            title="Closed Role",
            status=JobStatus.CLOSED,
        )

    def test_list_open_jobs_is_public_and_paginated(self):
        response = self.client.get("/api/v1/jobs/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIn("count", body)
        self.assertIn("next", body)
        self.assertIn("previous", body)
        self.assertIn("results", body)
        self.assertEqual(body["count"], 1)
        self.assertEqual(len(body["results"]), 1)

        card = body["results"][0]
        self.assertEqual(card["title"], "Backend Developer")
        self.assertEqual(card["company_name"], "Acme Corp")
        self.assertEqual(card["location"], "Tehran")
        self.assertEqual(card["employment_type"], "full_time")
        self.assertIn("id", card)

    def test_list_excludes_closed_jobs(self):
        titles = [item["title"] for item in self.client.get("/api/v1/jobs/").json()["results"]]
        self.assertNotIn("Closed Role", titles)

    def test_list_default_page_size_is_twenty(self):
        for index in range(21):
            self.create_job(title=f"Role {index}")

        response = self.client.get("/api/v1/jobs/")
        body = response.json()
        self.assertEqual(len(body["results"]), 20)
        self.assertEqual(body["count"], 22)

    def test_list_does_not_require_authentication(self):
        response = self.client.get("/api/v1/jobs/")
        self.assertEqual(response.status_code, 200)
