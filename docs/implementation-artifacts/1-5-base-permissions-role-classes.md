---
baseline_commit: NO_VCS
story_key: 1-5-base-permissions-role-classes
---

# Story 1.5: Base Permissions & Role Classes

Status: done

## Story

As the platform,
I want `IsJobSeeker` and `IsEmployer` permission classes,
so that FR28 role enforcement is reusable (foundation for FR28).

## Acceptance Criteria

1. **Given** authenticated user with `role` claim,
   **when** seeker-only endpoint called with employer token,
   **then** 403 returned.
2. **And** permission classes live in `core/permissions.py`.

## Tasks / Subtasks

- [x] **Create reusable permission classes** (AC: 2)
  - [x] Add `IsJobSeeker` in `core/permissions.py`
  - [x] Add `IsEmployer` in `core/permissions.py`
  - [x] Keep logic role-based + authenticated guard

- [x] **Integrate on protected probe endpoints** (AC: 1)
  - [x] Add seeker-only probe endpoint (`/api/v1/auth/probe-seeker/`)
  - [x] Add employer-only probe endpoint (`/api/v1/auth/probe-employer/`)
  - [x] Keep probes excluded from swagger schema

- [x] **Tests** (AC: 1ù2)
  - [x] Employer token blocked on seeker-only endpoint (403)
  - [x] Seeker token blocked on employer-only endpoint (403)
  - [x] Correct-role tokens accepted (200)
  - [x] Full regression suite passes

### Review Findings

- [x] [Review][Patch] Add unauthenticated access tests for role-probe endpoints (expect 401) [`backend/accounts/tests/test_permissions.py`]
- [x] [Review][Patch] Add invalid token tests for role-probe endpoints (expect 401 unified error shape) [`backend/accounts/tests/test_permissions.py`]

- [x] [Review][Defer] Probe endpoints can reveal user role by design (`200` vs `403`) [`backend/accounts/urls.py`] ù deferred, pre-existing
- [x] [Review][Defer] Probe endpoints are production-routable; remove or gate when real role-protected endpoints land [`backend/accounts/urls.py`] ù deferred, pre-existing

## Dev Notes

### Epic context (Epic 1 ù Foundation)

Story 1.5 introduces only base permission classes and role gate behavior. No object-level company/application ownership checks yet.

### Previous story intelligence (1.4)

[Source: `docs/implementation-artifacts/1-4-jwt-authentication-plumbing.md`]

- JWT access tokens already include `role` claim and authenticate users.
- `MeView` and auth endpoints are stable; role checks should be composable with `IsAuthenticated`.
- Public routes (`/api/v1/`, `/api/v1/health/`, `/api/v1/skills/`) must stay unaffected.

### Architecture compliance

[Source: `docs/planning-artifacts/architecture.md`]

- DRF permissions model calls for `IsAuthenticated` + custom `IsJobSeeker` / `IsEmployer`.
- Role values are `job_seeker` and `employer`.

### References

- [Source: `docs/planning-artifacts/epics.md` ù Story 1.5]
- [Source: `docs/planning-artifacts/architecture.md` ù authorization matrix]

## Dev Agent Record

### Agent Model Used

Codex 5.3

### Debug Log References

- Added role-permission probes in `accounts.views` to validate permission classes through authenticated endpoints.

### Completion Notes List

- Implemented `IsJobSeeker` and `IsEmployer` in `core/permissions.py`.
- Added probe endpoints with role-gated permissions and excluded them from OpenAPI docs.
- Added role permission integration tests (`accounts/tests/test_permissions.py`).
- Full test run passed: `python manage.py test accounts core skills config.tests` (26 tests).
- Added unauthenticated and invalid-token role-probe tests to lock 401 + unified error behavior.
- Full test run passed: `python manage.py test accounts core skills config.tests` (28 tests).

### File List

- `backend/core/permissions.py` (new)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (modified)
- `backend/accounts/tests/test_permissions.py` (new)
- `docs/implementation-artifacts/1-5-base-permissions-role-classes.md` (new)
- `docs/implementation-artifacts/sprint-status.yaml` (modified)

### Change Log

- 2026-06-02: Story 1.5 - base role permissions and 403 role-gate tests; 26 tests green.
- 2026-06-02: Code review follow-ups - added 401 unauthenticated/invalid-token coverage for role probes; 28 tests green.
