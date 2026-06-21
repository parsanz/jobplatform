---
baseline_commit: NO_VCS
story_key: 2-5-cross-role-email-enforcement
---

# Story 2.5: Cross-Role Email Enforcement

Status: done

## Story

As the platform,  
I want one email to map to only one role,  
so that FR3 is enforced at registration.

## Acceptance Criteria

1. **Given** email registered as seeker, **when** employer registration attempted with same email, **then** rejected with message "This email is already registered..."
2. **And** inverse case behaves the same.

## Tasks / Subtasks

- [x] **Enforcement** (AC: 1, 2)
  - [x] Shared `validate_registration_email` checks any existing user (role-agnostic)
  - [x] `User.email` unique constraint as database backstop
  - [x] Consistent `EMAIL_ALREADY_REGISTERED_MESSAGE` constant

- [x] **Tests** (AC: 1, 2)
  - [x] Seeker → employer rejection (no Company created)
  - [x] Employer → seeker rejection (no Profile created)
  - [x] Same error message both directions
  - [x] Case-insensitive email matching

## Dev Notes

### Already in place from Stories 2.1–2.2

- Registration serializers rejected duplicate emails; Story 2.5 centralizes validation and adds explicit cross-role coverage.

### Out of scope

- Role switching, multi-role accounts, account linking (Phase 2+).

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 2.5]
- [Source: PRD FR-3 — One email, one Role]

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Extracted `EMAIL_ALREADY_REGISTERED_MESSAGE` and `validate_registration_email()`.
- Both seeker and employer serializers use shared validator + IntegrityError fallback.
- Added dedicated cross-role test suite proving FR3 at API level.

### File List

- `backend/accounts/constants.py` (new)
- `backend/accounts/validators.py` (new)
- `backend/accounts/serializers.py` (modified)
- `backend/accounts/tests/test_cross_role_email.py` (new)
- `docs/implementation-artifacts/2-5-cross-role-email-enforcement.md` (new)

### Change Log

- 2026-06-10: Story 2.5 cross-role email enforcement verified and formalized.

### Validation notes

- Backend: 13 registration tests pass (`test_cross_role_email`, `test_seeker_register`, `test_employer_register`, `--keepdb`).
