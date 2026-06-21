from django.test import TestCase


class ApiV1StubTests(TestCase):
    def test_api_v1_root_returns_json(self):
        response = self.client.get("/api/v1/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"api": "v1", "status": "ok"})

    def test_cors_allows_localhost_3000(self):
        response = self.client.get(
            "/api/v1/",
            HTTP_ORIGIN="http://localhost:3000",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:3000",
        )
