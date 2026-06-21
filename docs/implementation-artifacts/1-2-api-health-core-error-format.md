---

baseline_commit: NO_VCS

story_key: 1-2-api-health-core-error-format

---



# Story 1.2: API Health & Core Error Format



Status: done



## Story



As an operator,

I want a health check and consistent JSON error responses,

so that deployments and clients handle failures predictably.



## Acceptance Criteria



1. **Given** the API is running with PostgreSQL available, **when** `GET /api/v1/health/` is called unauthenticated, **then** response is **200** with JSON status payload suitable for probes (NFR-OBS-2).



2. **Given** the API is running but the database is unreachable, **when** `GET /api/v1/health/` is called, **then** response is **503** with JSON indicating unhealthy database (so orchestrators do not mark the app healthy).



3. **When** a DRF validation error occurs on any API v1 endpoint, **then** response status is **400** (or **422** if project standardizes on 422 — use **400** to match DRF default unless changed globally) and body matches:



   ```json

   {

     "type": "validation_error",

     "errors": [

       { "field": "email", "message": "This field is required.", "code": "required" }

     ]

   }

   ```



4. **When** other handled API errors occur (e.g. `NotFound`, `PermissionDenied`), **then** body uses the same top-level shape with appropriate `type` and `errors[]` entries (field may be `non_field_errors` or `detail` as applicable).



5. **And** existing Story 1.1 behavior is preserved: `GET /api/v1/` stub still returns 200, CORS for `http://localhost:3000` still works.



## Tasks / Subtasks



- [x] **Create `core` Django app** (AC: 1–4)

  - [x] `python manage.py startapp core` or equivalent; register `core` in `INSTALLED_APPS` (after `rest_framework`, before domain apps)

  - [x] Add `core/urls.py` included under `api/v1/`



- [x] **Health endpoint** (AC: 1–2)

  - [x] `GET /api/v1/health/` — public, no auth

  - [x] Payload when healthy: at minimum `{"status": "ok"}`; recommend `{"status": "ok", "database": "ok"}`

  - [x] Run `connection.ensure_connection()` or `SELECT 1` to verify DB; return 503 if DB down

  - [x] Implement as DRF `APIView` or `@api_view` in `core/views.py`



- [x] **Unified exception handler** (AC: 3–4)

  - [x] Create `core/exceptions.py` with `custom_exception_handler(exc, context)` wrapping DRF's `exception_handler`

  - [x] Map `ValidationError` / serializer errors to `type: validation_error` and `errors[]` with `field`, `message`, `code`

  - [x] Map other API exceptions to consistent shape (`not_found`, `permission_denied`, etc.)

  - [x] Wire in `settings.py`: `REST_FRAMEWORK["EXCEPTION_HANDLER"] = "core.exceptions.custom_exception_handler"`



- [x] **URL routing refactor** (AC: 1, 5)

  - [x] Change `config/urls.py` to `path("api/v1/", include("core.urls"))` (or `config.api_urls`)

  - [x] `core/urls.py`: `health/` + keep `""` route for 1.1 stub (`api_v1_root` — move view to `core/views.py` or import from `config.api_views`)



- [x] **Tests** (AC: 1–4)

  - [x] `core/tests/test_health.py` — 200 when DB up; 503 when DB unavailable (mock `ensure_connection` or settings test DB)

  - [x] `core/tests/test_exceptions.py` — validation error shape via APIRequestFactory or minimal probe view

  - [x] Keep `config/tests/test_api_stub.py` passing (CORS + root stub)



- [x] **README** (AC: 1)

  - [x] Add health check to verification checklist: `curl http://127.0.0.1:8000/api/v1/health/`

### Review Findings

- [x] [Review][Decision] Health check exception scope — **Resolved (A):** catch `DatabaseError` (not bare `Exception`) and return 503 JSON.

- [x] [Review][Patch] Guard `validation-probe/` in production [`backend/core/views.py` `DebugOnlyMixin` → Http404 when `DEBUG=False`]
- [x] [Review][Patch] Broaden health DB failure handling — catch `DatabaseError` → 503 [`backend/core/views.py:16-18`]
- [x] [Review][Patch] Tighten exception-handler idempotency guard [`backend/core/exceptions.py:82-83`]
- [x] [Review][Patch] Fallback when flattened `errors` is empty [`backend/core/exceptions.py:85-88`]
- [x] [Review][Patch] Use dotted field paths for nested validation errors [`backend/core/exceptions.py:43-47`]
- [x] [Review][Patch] Add `PermissionDenied` HTTP integration test [`backend/core/tests/test_exceptions.py`]
- [x] [Review][Patch] Add `NotFound` HTTP integration test with full `code` assertion [`backend/core/tests/test_exceptions.py:22-30`]

- [x] [Review][Defer] Rate-limit / abuse hardening for public probe endpoints — deferred, pre-existing (Epic 2 auth throttling)
- [x] [Review][Defer] Map all DRF `APIException` subclasses to stable `type` values — deferred, pre-existing (expand as endpoints land)
- [x] [Review][Defer] `_flatten_errors` max-depth guard for pathological payloads — deferred, pre-existing
- [x] [Review][Defer] Implement health as DRF `APIView` with `AllowAny` — deferred, pre-existing (function view meets AC)
- [x] [Review][Defer] README security note for public health endpoint — deferred, pre-existing

## Dev Notes



### Epic context (Epic 1 — Foundation)



Story 1.2 builds on 1.1 local stack. **Do not** add JWT, skills, or domain models. Story 1.3+ will add feature endpoints that automatically inherit the error handler.



### Previous story intelligence (1.1)



[Source: `docs/implementation-artifacts/1-1-local-development-environment.md`]



- **Working stack:** Postgres via Docker, `backend/.env` from `.env.example`, DRF + CORS configured.

- **URLs today:** `config/urls.py` maps `api/v1/` → `config.api_views.api_v1_root` (function view, not include).

- **Tests:** `config/tests/test_api_stub.py` — protect root stub + CORS when refactoring URLs.

- **Windows:** Use `127.0.0.1` in `DATABASE_URL`; Docker Desktop must be running.

- **Review patches applied:** README Docker prerequisite; `.env.example` uses `127.0.0.1`.



### Current code to read before editing



| File | Current state | This story |

|------|---------------|------------|

| `backend/config/urls.py` | Direct `api_v1_root` on `api/v1/` | Refactor to `include("core.urls")` |

| `backend/config/api_views.py` | Root stub JSON | Move or re-export from `core/views.py` |

| `backend/config/settings.py` | `REST_FRAMEWORK` minimal | Add `EXCEPTION_HANDLER` |

| `backend/core/` | **Does not exist** | Create app |



### Architecture compliance



[Source: `docs/planning-artifacts/architecture.md`]



- **Error contract:** `{ "type": "validation_error", "errors": [{ "field", "message", "code" }] }`

- **Health:** `GET /health/` under `/api/v1/` → full path `/api/v1/health/` (NFR-OBS-2)

- **Location:** `core/exceptions.py` — unified API exception handler

- **Frontend (later):** 422 → map `errors[]` to RHF `setError` — stable `code` values matter



### Error handler implementation guide



```python

# core/exceptions.py — pattern (adapt, do not copy blindly)

from rest_framework.views import exception_handler as drf_exception_handler



def custom_exception_handler(exc, context):

    response = drf_exception_handler(exc, context)

    if response is None:

        return None

    # Normalize response.data into { type, errors: [...] }

    return response

```



**Field mapping for validation:**



- Serializer errors dict → flatten to list of `{field, message, code}`

- Use DRF error `.code` when present; fallback `"invalid"`



**Non-validation errors:**



- `type`: snake_case e.g. `not_found`, `permission_denied`, `authentication_failed`

- `errors`: `[{"field": "non_field_errors", "message": "...", "code": "..."}]`



### Health endpoint guide



- Public access (`AllowAny`)

- Do not require auth headers

- DB check: failure → **503** with `{"status": "error", "database": "unavailable"}` (exact keys documented in tests)

- Success → **200**



### File structure requirements



**Create:**



- `backend/core/` (app): `__init__.py`, `apps.py`, `views.py`, `urls.py`, `exceptions.py`, `tests/`



**Update:**



- `backend/config/settings.py` — `INSTALLED_APPS`, `EXCEPTION_HANDLER`

- `backend/config/urls.py` — include `core.urls`

- `README.md` — health check in verification

- Optionally remove or thin `config/api_views.py` after moving stub to `core`



**Do not:**



- Add `skills` app or migrations (Story 1.3)

- Add JWT (Story 1.4)

- Add OpenAPI/spectacular (later)

- Change frontend in this story



### Testing requirements



- Django tests in `core/tests/`

- All existing `config.tests` must still pass

- Manual: `curl http://127.0.0.1:8000/api/v1/health/`



### Anti-patterns



1. **Do not** return HTML error pages for API routes — JSON only via DRF handler.

2. **Do not** break `GET /api/v1/` stub from Story 1.1.

3. **Do not** put business logic in `core` beyond health + exceptions.

4. **Do not** use a different error JSON shape than architecture (no bare `{"detail": "..."}` only).



### Cross-story boundaries



| Story | Owns |

|-------|------|

| 1.3 | Skill model + `GET /skills/` |

| 1.4 | JWT |

| 1.5 | `IsJobSeeker` / `IsEmployer` in `core/permissions.py` |



### References



- [Source: `docs/planning-artifacts/epics.md` — Story 1.2]

- [Source: `docs/planning-artifacts/architecture.md` — API Strategy, Errors, System endpoints, `core/exceptions.py`]

- [Source: `docs/implementation-artifacts/1-1-local-development-environment.md`]



## Dev Agent Record



### Agent Model Used



Composer (Cursor)



### Debug Log References



- Resumed partial implementation from prior session; completed wiring (`INSTALLED_APPS`, `EXCEPTION_HANDLER`, `include("core.urls")`), removed `config/api_views.py`.



### Completion Notes List



- Added `core` app with `GET /api/v1/health/` (200 + DB ok, 503 when `OperationalError`), unified `custom_exception_handler` flattening DRF errors to `{ type, errors[] }`, and `ValidationProbeView` for tests only.

- Moved Story 1.1 `api_v1_root` to `core/views.py`; `config/urls.py` now includes `core.urls`.

- All 9 tests pass: `python manage.py test core config.tests`.

- Code review (2026-05-30): applied 7 patches — `DatabaseError` on health, DEBUG-gated probe views, exception-handler hardening, HTTP integration tests for `not_found` and `permission_denied`.

- README verification checklist includes health `curl`.



### File List



- `backend/core/__init__.py` (new)

- `backend/core/apps.py` (new)

- `backend/core/views.py` (new)

- `backend/core/urls.py` (new)

- `backend/core/exceptions.py` (new)

- `backend/core/tests/__init__.py` (new)

- `backend/core/tests/test_health.py` (new)

- `backend/core/tests/test_exceptions.py` (new)

- `backend/config/settings.py` (modified)

- `backend/config/urls.py` (modified)

- `backend/config/api_views.py` (deleted)

- `README.md` (modified)



### Change Log



- 2026-05-30: Story 1.2 — health endpoint, unified API error format, core app and URL refactor; 7 tests green.
- 2026-05-30: Code review patches — DEBUG probe guards, `DatabaseError` health handling, exception flattening fixes; 9 tests green.


