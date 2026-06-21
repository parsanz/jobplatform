from django.test import TestCase, override_settings


def _assert_error_item_shape(test_case, item):
    test_case.assertIn("field", item)
    test_case.assertIn("message", item)
    test_case.assertIn("code", item)


class ExceptionHandlerTests(TestCase):
    @override_settings(DEBUG=True)
    def test_validation_error_shape(self):
        response = self.client.post(
            "/api/v1/validation-probe/",
            data={},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        self.assertTrue(any(e["field"] == "email" for e in body["errors"]))
        self.assertTrue(all("message" in e and "code" in e for e in body["errors"]))

    @override_settings(DEBUG=True)
    def test_not_found_http_integration(self):
        response = self.client.get("/api/v1/not-found-probe/")
        self.assertEqual(response.status_code, 404)
        body = response.json()
        self.assertEqual(body["type"], "not_found")
        self.assertEqual(len(body["errors"]), 1)
        _assert_error_item_shape(self, body["errors"][0])

    @override_settings(DEBUG=True)
    def test_permission_denied_http_integration(self):
        response = self.client.get("/api/v1/permission-denied-probe/")
        self.assertEqual(response.status_code, 403)
        body = response.json()
        self.assertEqual(body["type"], "permission_denied")
        self.assertEqual(len(body["errors"]), 1)
        _assert_error_item_shape(self, body["errors"][0])

    @override_settings(DEBUG=True)
    def test_validation_probe_view_success(self):
        response = self.client.post(
            "/api/v1/validation-probe/",
            {"email": "test@example.com"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)

    @override_settings(DEBUG=False)
    def test_debug_probes_return_404_when_debug_false(self):
        response = self.client.get("/api/v1/not-found-probe/")
        self.assertEqual(response.status_code, 404)
        response = self.client.post(
            "/api/v1/validation-probe/",
            data={},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)
