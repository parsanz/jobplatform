"""Stable string codes for reference_data rows (use codes, never numeric IDs in logic)."""


class UserRoleCode:
    JOB_SEEKER = "job_seeker"
    EMPLOYER = "employer"

    @classmethod
    def choices(cls) -> list[tuple[str, str]]:
        return [(cls.JOB_SEEKER, "Job Seeker"), (cls.EMPLOYER, "Employer")]


class ApplicationStatusCode:
    APPLIED = "applied"
    UNDER_REVIEW = "under_review"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

    @classmethod
    def choices(cls) -> list[tuple[str, str]]:
        return [
            (cls.APPLIED, "Applied"),
            (cls.UNDER_REVIEW, "Under review"),
            (cls.ACCEPTED, "Accepted"),
            (cls.REJECTED, "Rejected"),
        ]


class JobStatusCode:
    OPEN = "open"
    CLOSED = "closed"

    @classmethod
    def choices(cls) -> list[tuple[str, str]]:
        return [(cls.OPEN, "Open"), (cls.CLOSED, "Closed")]


class EmploymentTypeCode:
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    INTERNSHIP = "internship"

    @classmethod
    def choices(cls) -> list[tuple[str, str]]:
        return [
            (cls.FULL_TIME, "Full-time"),
            (cls.PART_TIME, "Part-time"),
            (cls.CONTRACT, "Contract"),
            (cls.INTERNSHIP, "Internship"),
        ]


class AuthProviderTypeCode:
    GOOGLE = "google"
    LINKEDIN = "linkedin"

    @classmethod
    def choices(cls) -> list[tuple[str, str]]:
        return [(cls.GOOGLE, "Google"), (cls.LINKEDIN, "LinkedIn")]
