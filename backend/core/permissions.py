from rest_framework.permissions import BasePermission


class IsJobSeeker(BasePermission):
    message = "You must be a job seeker to perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and getattr(user, "role_code", None) == "job_seeker")


class IsEmployer(BasePermission):
    message = "You must be an employer to perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and getattr(user, "role_code", None) == "employer")
