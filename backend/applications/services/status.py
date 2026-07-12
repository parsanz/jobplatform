from django.db import transaction

from applications.models import Application, ApplicationStatus, ApplicationStatusHistory
from reference_data.lookups import get_application_status


class StatusTransitionError(Exception):
    def __init__(self, code: str, message: str):
        self.code = code
        self.message = message
        super().__init__(message)


ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    ApplicationStatus.APPLIED: {
        ApplicationStatus.UNDER_REVIEW,
        ApplicationStatus.REJECTED,
    },
    ApplicationStatus.UNDER_REVIEW: {
        ApplicationStatus.ACCEPTED,
        ApplicationStatus.REJECTED,
    },
    ApplicationStatus.ACCEPTED: set(),
    ApplicationStatus.REJECTED: set(),
}

TERMINAL_STATUSES = {
    ApplicationStatus.ACCEPTED,
    ApplicationStatus.REJECTED,
}


def get_allowed_transitions(current_status: str) -> set[str]:
    return ALLOWED_TRANSITIONS.get(current_status, set())


def transition_application(*, application: Application, new_status: str, changed_by) -> Application:
    valid_statuses = {choice for choice, _ in ApplicationStatus.choices()}
    if new_status not in valid_statuses:
        raise StatusTransitionError("invalid_status", "Invalid status.")

    current_status = application.status_code
    if current_status in TERMINAL_STATUSES:
        raise StatusTransitionError(
            "terminal_status",
            "Cannot change status of a finalized application.",
        )

    if new_status == current_status:
        return application

    allowed = get_allowed_transitions(current_status)
    if new_status not in allowed:
        raise StatusTransitionError(
            "invalid_transition",
            f"Cannot transition from {current_status} to {new_status}.",
        )

    with transaction.atomic():
        from_status = application.status
        application.status = get_application_status(new_status)
        application.save(update_fields=["status", "updated_at", "updated_by", "row_version"])
        ApplicationStatusHistory.objects.create(
            application=application,
            from_status=from_status,
            to_status=application.status,
            changed_by=changed_by,
        )

    return application
