from rest_framework.throttling import SimpleRateThrottle


class AuthRateThrottle(SimpleRateThrottle):
    """Rate limit auth endpoints to 10 requests per minute per IP (NFR-SEC-2)."""

    scope = "auth"

    def get_cache_key(self, request, view):
        ident = self.get_ident(request)
        if not ident:
            return None
        return self.cache_format % {"scope": self.scope, "ident": ident}


class PasswordResetRateThrottle(SimpleRateThrottle):
    """Rate limit password reset requests to 10 per minute per IP (NFR-SEC-2)."""

    scope = "password_reset"

    def get_cache_key(self, request, view):
        ident = self.get_ident(request)
        if not ident:
            return None
        return self.cache_format % {"scope": self.scope, "ident": ident}


class AiMatchRateThrottle(SimpleRateThrottle):
    """Keep free-tier Groq usage low for demos (per authenticated user)."""

    scope = "ai_match"

    def get_cache_key(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return None
        return self.cache_format % {"scope": self.scope, "ident": request.user.pk}
