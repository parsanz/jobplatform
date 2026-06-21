---
baseline_commit: NO_VCS
story_key: 1-4-jwt-authentication-plumbing
---

# Story 1.4: JWT Authentication Plumbing

Status: done

## Story

As the platform,
I want access and refresh JWT issuance and validation,
so that protected endpoints enforce authentication (architecture AD-1).

## Acceptance Criteria

1. **Given** the database is migrated, **when** the `accounts.User` model is inspected, **then** it exists with UUID PK, unique `email`, hashed password, and `role` (`job_seeker` | `employer`).

2. **Given** JWT is configured, **when** settings are loaded, **then** access token lifetime is ~15 minutes and refresh token lifetime is ~7 days (architecture AD-1).

3. **Given** a valid user exists, **when** `POST /api/v1/auth/login/` with correct email/password, **then** response is **200** with `access` and `refresh` tokens; access token includes `role` and `email` claims.

4. **Given** a valid refresh token, **when** `POST /api/v1/auth/token/refresh/` with `refresh` body field, **then** response is **200** with new `access` (and rotated `refresh` if rotation enabled).

5. **Given** a protected endpoint (`GET /api/v1/auth/me/`), **when** called with valid `Authorization: Bearer <access>`, **then** response is **200** with `id`, `email`, `role`.

6. **Given** a protected endpoint, **when** called with missing, invalid, or expired access token, **then** response is **401** with unified error shape (`type`, `errors[]`) from Story 1.2.

7. **And** public endpoints (`/api/v1/`, `/health/`, `/skills/`) remain accessible without auth (no global `IsAuthenticated` default).

## Tasks / Subtasks

- [x] **Custom User model** (AC: 1)
  - [x] `accounts.User`: UUID PK, `email` (unique), `role` choices, `is_active`; `USERNAME_FIELD = "email"`
  - [x] `AUTH_USER_MODEL = "accounts.User"` in settings
  - [x] Initial migration; register in Django admin

- [x] **Install & configure SimpleJWT** (AC: 2, 3, 4)
  - [x] Add `djangorestframework-simplejwt` to `requirements.txt`
  - [x] `SIMPLE_JWT`: access 15m, refresh 7d, rotation on
  - [x] `REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"]` = JWT only (no session auth for API)
  - [x] Custom `TokenObtainPairSerializer` adding `role` + `email` to access token claims

- [x] **Auth routes** (AC: 3–5)
  - [x] `accounts/urls.py`: `auth/login/`, `auth/token/refresh/`, `auth/me/` (protected whoami)
  - [x] Include `accounts.urls` from `core/urls.py`
  - [x] **Do not** implement register/reset (Epic 2)

- [x] **Tests** (AC: 3–7)
  - [x] Login returns tokens; claims include role
  - [x] Refresh works
  - [x] `/auth/me/` 200 with Bearer, 401 without/invalid
  - [x] Expired token returns 401 unified shape
  - [x] Public `skills/` still 200 without auth
  - [x] Full suite: `python manage.py test accounts skills core config.tests`

- [x] **Docs & env** (AC: 2)
  - [x] README: login/refresh curl examples
  - [x] `.env.example`: note `SECRET_KEY` used for JWT signing

### Review Findings

- [x] [Review][Patch] Remove out-of-scope register endpoint from Story 1.4 [`backend/accounts/urls.py`, `backend/accounts/views.py`]
- [x] [Review][Patch] Guard Swagger/OpenAPI docs outside local debug usage [`backend/config/urls.py`]
- [x] [Review][Patch] Handle registration email race with DB integrity catch [`backend/accounts/serializers.py`]
- [x] [Review][Patch] Require non-empty password in user manager paths [`backend/accounts/managers.py`]

- [x] [Review][Defer] Existing local DBs may need reset after custom User introduction [`backend/accounts/migrations/0001_initial.py`] — deferred, pre-existing

## Dev Notes

### Epic context (Epic 1 — Foundation)

JWT **plumbing** only — no registration, password reset, or `IsJobSeeker`/`IsEmployer` (Stories 1.5, Epic 2). No frontend auth store in this story (Story 1.6).

### Previous story intelligence (1.3)

[Source: `docs/implementation-artifacts/1-3-skill-catalog-model-seed-data.md`]

- Route pattern: `core/urls.py` → `include("skills.urls")`; same for `accounts.urls`.
- Errors: `core.exceptions.custom_exception_handler` — 401 must use `{ type, errors[] }`.
- Bilingual skills unchanged; do not break `GET /api/v1/skills/`.
- 14 tests in last story; extend regression suite.
- Postgres + Docker; `127.0.0.1` in `DATABASE_URL`.

### Architecture compliance

[Source: `docs/planning-artifacts/architecture.md`]

| Requirement | Implementation |
|-------------|----------------|
| AD-1 | SimpleJWT access ~15m, refresh ~7d |
| AD-2 | Custom `accounts.User` with `role` enum |
| JWT claims | `user_id`, `email`, `role` on access token |
| Auth paths | `/api/v1/auth/login/`, `/auth/token/refresh/` |
| Public vs protected | No default `IsAuthenticated`; per-view only |

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 1.4]
- [Source: `docs/planning-artifacts/architecture.md` — JWT Claims, Auth endpoints, accounts.User]

## Dev Agent Record

### Agent Model Used

Composer (Cursor)

### Debug Log References

- Existing dev DB from pre-1.4 migrations may need reset after `AUTH_USER_MODEL` (see README note).

### Completion Notes List

- Custom `accounts.User` (UUID, email, role) + `djangorestframework-simplejwt` 5.5.1.
- Login, token refresh, protected `GET /auth/me/`; access token claims include `email` and `role`.
- 401 responses use unified error handler; public routes unchanged.
- 21 tests pass.
- Code-review patches applied: removed out-of-scope register endpoint, debug-gated docs routes, added manager password guard, and integrity-safe registration serializer path.
- 22 tests pass.

### File List

- `backend/accounts/models.py` (modified)
- `backend/accounts/managers.py` (new)
- `backend/accounts/serializers.py` (new)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (new)
- `backend/accounts/admin.py` (modified)
- `backend/accounts/migrations/0001_initial.py` (new)
- `backend/accounts/tests/__init__.py` (new)
- `backend/accounts/tests/test_jwt.py` (new)
- `backend/accounts/tests/test_managers.py` (new)
- `backend/accounts/tests.py` (deleted)
- `backend/config/settings.py` (modified)
- `backend/core/urls.py` (modified)
- `backend/requirements.txt` (modified)
- `backend/.env.example` (modified)
- `README.md` (modified)

### Change Log

- 2026-05-30: Story 1.4 — JWT plumbing with custom User, login/refresh/me endpoints; 21 tests green.
- 2026-06-02: Code review patches applied (remove register, debug-gate docs, manager password guard, serializer race handling); 22 tests green.
