from core.green_bank import current_actor_id


class AuditActorMiddleware:
    """Attach authenticated user UUID for Green Bank audit columns."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = getattr(request, "user", None)
        token = current_actor_id.set(
            user.pk if user is not None and getattr(user, "is_authenticated", False) else None
        )
        try:
            return self.get_response(request)
        finally:
            current_actor_id.reset(token)
