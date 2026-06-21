from unittest.mock import patch

from django.db.utils import DatabaseError
from django.test import TestCase


class HealthCheckTests(TestCase):
    def test_health_returns_200_when_database_available(self):
        response = self.client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"status": "ok", "database": "ok"},
        )

    @patch("core.views.connection.ensure_connection", side_effect=DatabaseError())
    def test_health_returns_503_when_database_unavailable(self, _mock_conn):
        response = self.client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(
            response.json(),
            {"status": "error", "database": "unavailable"},
        )
