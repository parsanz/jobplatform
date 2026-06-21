---
baseline_commit: NO_VCS
story_key: 2-6-authprovider-schema-stub-phase-2
---

# Story 2.6: AuthProvider Schema Stub (Phase 2)

Status: done

## Story

As an architect,  
I want AuthProvider table ready for future SSO,  
so that FR29 is satisfied without SSO UI.

## Acceptance Criteria

1. **Given** migration applied, **then** `AuthProvider` model exists (`user`, `provider`, `provider_subject`) with unique constraint.
2. **And** no SSO routes in MVP.

## Tasks / Subtasks

- [x] **Schema** (AC: 1)
  - [x] `AuthProvider` model with `google` / `linkedin` provider choices
  - [x] `linked_at` timestamp
  - [x] Unique constraint on (`provider`, `provider_subject`)
  - [x] Migration `0003_authprovider.py`
  - [x] Django admin registration

- [x] **Tests** (AC: 1)
  - [x] Model fields and relations
  - [x] Unique constraint enforcement
  - [x] Multiple providers per user allowed
  - [x] Email/password users have zero providers by default

- [x] **No MVP SSO** (AC: 2)
  - [x] No OAuth/SSO API routes added

## Dev Notes

### Phase 2 usage (not implemented)

- Google/LinkedIn OAuth callback will create `AuthProvider` rows linked to `User`.
- Email/password users remain valid with zero `AuthProvider` rows.

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 2.6]
- [Source: `docs/planning-artifacts/architecture.md` — AuthProvider]
- [Source: PRD FR-29]

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `AuthProvider` and `AuthProviderType` to `accounts.models`.
- Registered model in Django admin for local inspection.
- Verified no OAuth/SSO routes exist in backend URL config.

### File List

- `backend/accounts/models.py` (modified)
- `backend/accounts/migrations/0003_authprovider.py` (new)
- `backend/accounts/admin.py` (modified)
- `backend/accounts/tests/test_auth_provider.py` (new)
- `docs/implementation-artifacts/2-6-authprovider-schema-stub-phase-2.md` (new)

### Change Log

- 2026-06-10: Story 2.6 AuthProvider schema stub completed; Epic 2 auth stories done.

### Validation notes

- Backend: 5 AuthProvider model tests pass (`--keepdb`).
