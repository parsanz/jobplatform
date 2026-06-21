from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.views import exception_handler as drf_exception_handler

EXCEPTION_TYPE_BY_CLASS = {
    ValidationError: "validation_error",
    NotFound: "not_found",
    PermissionDenied: "permission_denied",
    NotAuthenticated: "not_authenticated",
    AuthenticationFailed: "authentication_failed",
    Throttled: "throttled",
}

_DEFAULT_ERROR = {
    "field": "non_field_errors",
    "message": "Invalid request.",
    "code": "invalid",
}


def _error_code(detail) -> str:
    code = getattr(detail, "code", None)
    return code if code else "invalid"


def _field_name(key: str, parent_field: str | None) -> str:
    if key == "detail":
        return parent_field or "non_field_errors"
    if parent_field:
        return f"{parent_field}.{key}"
    return key


def _flatten_errors(data, parent_field: str | None = None) -> list[dict]:
    errors: list[dict] = []

    if isinstance(data, list):
        field = parent_field or "non_field_errors"
        for item in data:
            if isinstance(item, (dict, list)):
                errors.extend(_flatten_errors(item, field))
            else:
                errors.append(
                    {
                        "field": field,
                        "message": str(item),
                        "code": _error_code(item),
                    }
                )
        return errors

    if isinstance(data, dict):
        for key, value in data.items():
            field = _field_name(key, parent_field)
            if isinstance(value, (list, dict)):
                errors.extend(_flatten_errors(value, field))
            else:
                errors.append(
                    {
                        "field": field,
                        "message": str(value),
                        "code": _error_code(value),
                    }
                )
        return errors

    errors.append(
        {
            "field": parent_field or "non_field_errors",
            "message": str(data),
            "code": _error_code(data),
        }
    )
    return errors


def _resolve_error_type(exc: Exception) -> str:
    for exc_class, error_type in EXCEPTION_TYPE_BY_CLASS.items():
        if isinstance(exc, exc_class):
            return error_type
    if isinstance(exc, APIException):
        return getattr(exc, "default_code", "error")
    return "error"


def custom_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)
    if response is None:
        return None

    if (
        isinstance(response.data, dict)
        and "type" in response.data
        and isinstance(response.data.get("errors"), list)
    ):
        return response

    errors = _flatten_errors(response.data)
    if not errors:
        errors = [_DEFAULT_ERROR.copy()]

    response.data = {
        "type": _resolve_error_type(exc),
        "errors": errors,
    }
    return response
