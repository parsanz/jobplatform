---
baseline_commit: NO_VCS
story_key: 1-3-skill-catalog-model-seed-data
---

# Story 1.3: Skill Catalog Model & Seed Data

Status: done

## Story

As the platform,
I want a predefined Skill catalog in the database,
so that seekers and employers select skills by stable ID (FR9).

## Acceptance Criteria

1. **Given** a fresh database, **when** migrations run, **then** `skills.Skill` table exists with unique `name_en`, required `name_fa`, and stable UUID primary key.

2. **Given** migrations have run, **when** seed data is applied (fixture or data migration), **then** the catalog contains ≥20 representative tech/business skills with English and Farsi labels.

3. **Given** the catalog is seeded, **when** `GET /api/v1/skills/` is called without authentication, **then** response is **200** with paginated JSON: `{ count, next, previous, results }` where each result includes `id`, `name_en`, `name_fa`, and `slug`.

4. **And** pagination follows architecture: `?page=1&page_size=20` (default page size 20).

5. **And** Story 1.1–1.2 behavior is preserved (health, API root stub, CORS, unified error format).

## Tasks / Subtasks

- [x] **Create `skills` Django app** (AC: 1)
  - [x] `startapp skills`; register in `INSTALLED_APPS` (after `core`, before domain apps)
  - [x] `Skill` model: `UUID` PK, `name_en` (unique), `name_fa`, `slug` (unique)

- [x] **Migrations & seed** (AC: 1–2)
  - [x] Initial migration for `Skill`
  - [x] Data migration (or fixture + documented `loaddata`) seeding ≥20 skills
  - [x] Slugs stable and unique (e.g. `python`, `customer-service`)

- [x] **Public list API** (AC: 3–4)
  - [x] `SkillSerializer` — `id`, `name_en`, `name_fa`, `slug` (read-only)
  - [x] `SkillListView` — `ListAPIView`, `AllowAny`, `PageNumberPagination` page_size=20
  - [x] `skills/urls.py` → `skills/` under `/api/v1/` (include from `core/urls.py`)

- [x] **Tests** (AC: 1–4)
  - [x] Model: unique `name_en` constraint; bilingual seed verified
  - [x] API: 200 unauthenticated, pagination shape, ≥20 results after migrate
  - [x] Regression: `python manage.py test skills core config.tests`

- [x] **Docs** (AC: 2)
  - [x] README: note catalog seeded on migrate; optional `curl` for `GET /api/v1/skills/`

## Dev Notes

### Epic context (Epic 1 — Foundation)

First domain data story. **Do not** add JWT (1.4), permissions (1.5), or frontend SkillPicker (later epics). **Do not** add `ProfileSkill` / `JobSkill` — those belong to Epics 4 and 6.

### Previous story intelligence (1.2)

[Source: `docs/implementation-artifacts/1-2-api-health-core-error-format.md`]

- `core` app owns health, exception handler, DEBUG-only probe views.
- `config/urls.py` → `path("api/v1/", include("core.urls"))`.
- Add new routes via `core/urls.py` includes (e.g. `path("", include("skills.urls"))`).
- Unified errors via `REST_FRAMEWORK["EXCEPTION_HANDLER"]` — validation errors use `{ type, errors[] }`.
- Tests: 9 passing in `core` + `config.tests`; use same `TestCase` + DB patterns.
- Windows: Postgres via Docker; `127.0.0.1` in `DATABASE_URL`.

### Architecture compliance

[Source: `docs/planning-artifacts/architecture.md`]

| Requirement | Implementation |
|-------------|----------------|
| `skills.Skill` | `id` UUID PK, `name_en` unique, `name_fa` display, `slug` for filters |
| Seed | migration/fixture; `loaddata skills` or data migration |
| `GET /skills/` | Public, FR-9; full path `/api/v1/skills/` |
| Pagination | `{ count, next, previous, results }`, `page_size=20` |
| Stable Skill IDs | Never reuse PKs; no user-created skills in MVP |

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 1.3]
- [Source: `docs/planning-artifacts/architecture.md` — `skills.Skill`, Skills endpoints, pagination]

## Dev Agent Record

### Agent Model Used

Composer (Cursor)

### Debug Log References

### Completion Notes List

- Added `skills` app with `Skill` model (UUID PK, unique `name_en`, `name_fa`, slug), data migration seeding 24 skills.
- Migration `0003_bilingual_skill_names` adds Farsi labels for all seeded skills.
- Public `GET /api/v1/skills/` returns `name_en`, `name_fa`, `slug` with pagination (default 20).
- Wired via `core/urls.py` include; 14 tests pass (`skills` + `core` + `config.tests`).

### File List

- `backend/skills/__init__.py` (new)
- `backend/skills/apps.py` (new)
- `backend/skills/models.py` (new)
- `backend/skills/serializers.py` (new)
- `backend/skills/views.py` (new)
- `backend/skills/urls.py` (new)
- `backend/skills/admin.py` (new)
- `backend/skills/migrations/0001_initial.py` (new)
- `backend/skills/migrations/0002_seed_skills.py` (new)
- `backend/skills/migrations/0003_bilingual_skill_names.py` (new)
- `backend/skills/tests/__init__.py` (new)
- `backend/skills/tests/test_models.py` (new)
- `backend/skills/tests/test_api.py` (new)
- `backend/config/settings.py` (modified)
- `backend/core/urls.py` (modified)
- `README.md` (modified)

### Change Log

- 2026-05-30: Story 1.3 — Skill catalog model, seed migration, public paginated list API; 13 tests green.
- 2026-05-30: Bilingual `name_en` / `name_fa`; migration 0003; 14 tests green.

### Review Findings

- [x] [Review][Decision] API field names for bilingual catalog — **Resolved:** expose `name_en` and `name_fa` (not nested `name` object) for simple SkillPicker consumption.

- [x] [Review][Defer] `architecture.md` still documents single `name` field — deferred; update when architecture doc is next edited.

**Review outcome:** Approve — AC met, 14 tests passing, no open patches.
