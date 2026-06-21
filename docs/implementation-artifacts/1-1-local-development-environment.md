---
baseline_commit: NO_VCS
story_key: 1-1-local-development-environment
---

# Story 1.1: Local Development Environment

Status: done

<!-- Ultimate context engine analysis completed — comprehensive developer guide for Story 1.1 -->

## Story

As a developer,
I want the project to run locally with PostgreSQL and documented env vars,
so that the team can develop against a consistent stack.

## Acceptance Criteria

1. **Given** a clone of the jobplatform repo, **when** a developer follows the root `README.md` setup (Python venv, `pip install`, `npm install`, PostgreSQL database `jobplatform`, copied `.env` files), **then** `python manage.py migrate` succeeds and both `python manage.py runserver` (port 8000) and `npm run dev` in `frontend/` (port 3000) start without errors.

2. **And** `frontend/package.json` pins **Next.js 15.5.18** (and matching `eslint-config-next` 15.5.x) — not 16.x — per architecture.

3. **And** CORS allows the browser origin `http://localhost:3000` to call `http://localhost:8000/api/v1/` (preflight and API requests succeed once a minimal route exists; Story 1.2 adds `/health/`).

4. **And** optional `docker-compose.yml` at repo root for PostgreSQL (+ Mailpit for later password-reset stories) is documented in `README.md` with start/stop commands.

## Tasks / Subtasks

- [x] **Root documentation** (AC: 1, 4)
  - [x] Create `README.md` at repo root with prerequisites (Python 3.12+, Node 20+, PostgreSQL 16+ or Docker)
  - [x] Document backend setup: venv, `pip install -r backend/requirements.txt`, copy `backend/.env.example` → `backend/.env`
  - [x] Document frontend setup: `cd frontend && npm install`, copy `frontend/.env.local.example` → `frontend/.env.local`
  - [x] Document DB: `createdb jobplatform` OR `docker compose up -d postgres`
  - [x] Document run: two terminals — `runserver` + `next dev`
  - [x] Document verification checklist (migrate, URLs, CORS smoke test)

- [x] **Backend dependencies & env** (AC: 1)
  - [x] Add `backend/requirements.txt` pinning Django 6.x, DRF, `psycopg2-binary`, `python-dotenv`, `django-cors-headers` (match versions already in `.venv` if present)
  - [x] Add `backend/.env.example` with documented keys (see Dev Notes)
  - [x] Load env in settings via `python-dotenv` (do not commit secrets)

- [x] **PostgreSQL & Django settings** (AC: 1)
  - [x] Replace SQLite default in `backend/config/settings.py` with PostgreSQL from env (`DATABASE_URL` or discrete `DB_*` vars)
  - [x] Register domain apps in `INSTALLED_APPS`: `accounts`, `profiles`, `companies`, `jobs`, `applications` (empty models OK for migrate)
  - [x] Add `rest_framework`, `corsheaders`; place `CorsMiddleware` high in `MIDDLEWARE`
  - [x] Configure `CORS_ALLOWED_ORIGINS` = `http://localhost:3000` (from env)
  - [x] Set `ALLOWED_HOSTS` for local (`localhost`, `127.0.0.1`)
  - [x] Optional: begin `config/settings/` split (`base.py` + `local.py`) per architecture — acceptable to keep single `settings.py` for this story if env-driven and documented

- [x] **API URL prefix stub** (AC: 3)
  - [x] In `backend/config/urls.py`, include a placeholder `path("api/v1/", ...)` (empty include or minimal view) so CORS target path prefix exists
  - [x] Do **not** implement health endpoint here — Story 1.2 owns `/api/v1/health/`

- [x] **Frontend Next.js pin** (AC: 2)
  - [x] Set `next` and `eslint-config-next` to **15.5.18** in `frontend/package.json`
  - [x] Run `npm install`; confirm `npm run dev` and `npm run build` succeed
  - [x] Add `frontend/.env.local.example` with `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`

- [x] **Docker Compose (optional)** (AC: 4)
  - [x] Add root `docker-compose.yml`: `postgres:16` with DB `jobplatform`, user/password documented; optional `mailpit` service for Story 2.4
  - [x] Document connection string in README when using Compose

- [x] **Smoke verification** (AC: 1–3)
  - [x] `python manage.py migrate` on fresh DB
  - [x] `curl` or browser: frontend loads at :3000; backend responds at :8000
  - [x] Document one-line CORS check (browser devtools or `curl -H "Origin: http://localhost:3000"`)

### Review Findings

- [x] [Review][Patch] README — state Docker Desktop must be running before `migrate` [README.md]
- [x] [Review][Patch] Use `127.0.0.1` in `DATABASE_URL` example for reliable Windows connectivity [backend/.env.example]
- [x] [Review][Defer] Split `config/settings/` into base/local per architecture — deferred, accepted for Story 1.1 scope
- [x] [Review][Defer] Add explicit OPTIONS preflight test — deferred; GET + Origin test sufficient for Story 1.1

## Dev Notes

### Epic context (Epic 1 — Foundation)

This is the **first story** in Epic 1. It unblocks all backend/frontend work. Stories 1.2–1.6 add health API, skills seed, JWT, permissions, and AppShell — **do not** implement those features here beyond minimal wiring.

**Sprint order:** 1 → 2 → 6 → 3 → 4 → 5 → 7 (see `epics.md`).

### Current repo state (read before editing)

| Area | Current state | This story must |
|------|---------------|-----------------|
| `backend/config/settings.py` | SQLite, no DRF/CORS, domain apps **not** in `INSTALLED_APPS` | PostgreSQL + CORS + register apps |
| `backend/config/urls.py` | Admin only | Add `api/v1/` include stub |
| Domain `models.py` | Empty placeholders in `accounts`, `profiles`, `companies`, `jobs`, `applications` | OK — migrate empty apps |
| `backend/requirements.txt` | **Missing** | Create with pinned deps |
| Root `README.md` | **Missing** | Create setup guide |
| `docker-compose.yml` | **Missing** | Add optional Postgres/Mailpit |
| `frontend/package.json` | `next`: **16.2.6** | Downgrade/pin to **15.5.18** |
| `.env` samples | **Missing** | Add `.env.example` files |

### Architecture compliance

[Source: `docs/planning-artifacts/architecture.md`]

- **Stack:** Django 6 + DRF + PostgreSQL 16+; Next.js **15.5.18**; local-only MVP.
- **Topology:** API `http://localhost:8000`, UI `http://localhost:3000`.
- **AD-7:** CORS allow `localhost:3000`.
- **Local dev table:** `DATABASE_URL` or equivalent, `SECRET_KEY`, `MEDIA_ROOT` (can default under `backend/media/`), `CORS_ALLOWED_ORIGINS`, frontend `NEXT_PUBLIC_API_URL`.

### Environment variables (document in `.env.example`)

**Backend (`backend/.env.example`):**

```env
SECRET_KEY=change-me-local-only
DEBUG=True
DATABASE_URL=postgres://jobplatform:jobplatform@localhost:5432/jobplatform
# Or: DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT
CORS_ALLOWED_ORIGINS=http://localhost:3000
ALLOWED_HOSTS=localhost,127.0.0.1
MEDIA_ROOT=media
```

**Frontend (`frontend/.env.local.example`):**

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Library / version requirements

| Package | Target |
|---------|--------|
| Python | 3.12+ |
| Django | 6.0.x (matches scaffold) |
| djangorestframework | Latest compatible with Django 6 |
| psycopg2-binary | For PostgreSQL |
| django-cors-headers | 4.x |
| python-dotenv | 1.x |
| Next.js | **15.5.18** exactly |
| React | 19.x (keep compatible with Next 15.5.18) |

After changing Next version, align `eslint-config-next` to **15.5.18**. Re-run `npm install` and fix any peer dependency warnings documented in README.

### File structure requirements

**Create:**

- `README.md` (repo root)
- `docker-compose.yml` (optional services)
- `backend/requirements.txt`
- `backend/.env.example`
- `frontend/.env.local.example`

**Update:**

- `backend/config/settings.py` (or introduce `config/settings/local.py` + `DJANGO_SETTINGS_MODULE`)
- `backend/config/urls.py`
- `frontend/package.json` (+ lockfile via `npm install`)

**Do not:**

- Add domain models beyond empty stubs (later stories).
- Implement JWT, health endpoint, or custom User model (Stories 1.2–1.4).
- Change UX/DESIGN.md or add AppShell (Story 1.6).

### Testing requirements

- **Manual acceptance only** for this story (no pytest suite required unless you add a minimal smoke test).
- Verification commands to document in README:
  - `cd backend && python manage.py migrate`
  - `cd backend && python manage.py runserver`
  - `cd frontend && npm run dev`
- Optional: `python manage.py check` passes.

### Anti-patterns (prevent common mistakes)

1. **Do not leave SQLite** as default — AC requires PostgreSQL database `jobplatform`.
2. **Do not skip CORS** — frontend will call API directly (AD-8: not middleware-only auth later).
3. **Do not pin Next 16** — product decision is 15.5.18 security line.
4. **Do not commit** `.env` or `.env.local` — only `.example` files.
5. **Do not add business logic** in empty apps — register for migrations only.
6. **Preserve** existing app folder layout under `backend/` (`accounts`, `profiles`, etc.) — do not rename apps.

### Cross-story boundaries

| Story | Owns | Not in 1.1 |
|-------|------|------------|
| 1.2 | `/api/v1/health/`, JSON error format | Health view |
| 1.3 | Skill model + seed | Skills data |
| 1.4 | JWT + User stub | Auth endpoints |
| 1.6 | AppShell, shadcn theme | UI shell |

### Latest technical notes (Next.js 15.5.18)

- Pin exact version: `"next": "15.5.18"` in `package.json` (not caret range that resolves to 16).
- Use App Router under `frontend/app/` (already scaffolded).
- If `npm run build` fails after downgrade, check React 19 compatibility with Next 15.5.18 release notes and adjust only if required — prefer keeping React 19 per architecture.

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 1.1]
- [Source: `docs/planning-artifacts/architecture.md` — Technology Stack, AD-7, Local Development Setup, Folder Structure]
- [Source: `docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/addendum.md` — Tech stack]
- [Source: `docs/planning-artifacts/implementation-readiness-report-2026-05-30.md` — Next.js alignment]

## Dev Agent Record

### Agent Model Used

Composer (dev-story workflow)

### Debug Log References

- Recreated `jobplatform-postgres` container when existing instance used `postgres/postgres` creds vs compose `jobplatform/jobplatform`.
- Fixed `eslint.config.mjs` imports for Next 15.5.18 (`*.js` suffix).

### Completion Notes List

- Root README, docker-compose (Postgres 16 + Mailpit), backend requirements and env examples added.
- Django settings: PostgreSQL via `DATABASE_URL`, CORS, DRF, domain apps registered.
- API stub at `GET /api/v1/` returns `{"api":"v1","status":"ok"}` with CORS for localhost:3000.
- Frontend pinned to Next.js **15.5.18**; `npm run build` succeeds.
- Verified: `manage.py check`, `migrate`, 2 Django tests pass, CORS header via curl.

### File List

- `README.md` (new)
- `docker-compose.yml` (new)
- `backend/requirements.txt` (new)
- `backend/.env.example` (new)
- `backend/.gitignore` (new)
- `backend/config/settings.py` (modified)
- `backend/config/urls.py` (modified)
- `backend/config/api_views.py` (new)
- `backend/config/tests/__init__.py` (new)
- `backend/config/tests/test_api_stub.py` (new)
- `frontend/package.json` (modified)
- `frontend/package-lock.json` (modified)
- `frontend/.env.local.example` (new)
- `frontend/eslint.config.mjs` (modified)
- `frontend/tsconfig.json` (modified by Next build)

## Change Log

- 2026-05-30: Story 1.1 implemented — local dev stack, PostgreSQL, CORS, Next 15.5.18, API v1 stub.
