# JobPlatform (جابینو)

A two-sided **job marketplace** MVP: job seekers discover and apply to openings; employers publish jobs and manage applicants. The product UI is Persian-first (RTL); the API and domain model are English-coded with bilingual skill labels where needed.

> **Full runbook:** [`HOW_TO_RUN.md`](HOW_TO_RUN.md) — Docker, Django, Next.js, demo seed, AI key, troubleshooting.

---

## What this project is

JobPlatform connects two roles on one platform:

| Role | Goal |
|------|------|
| **Job seeker** | Build a profile (skills + PDF resume), browse/search open jobs, apply, track application status, use AI “why this fits me” explanations |
| **Employer** | Register with a company, post and close jobs, review applicants company-wide, update application status |

It is designed as a **local MVP**: one modular Django backend, one Next.js frontend, PostgreSQL via Docker. Hosting and production ops are out of scope for this phase.

**Product thesis:** make the seeker → apply → employer review loop work end-to-end with clear roles, a fixed skill catalog (no free-text skills), and immutable application snapshots at apply time.

---

## Who it’s for

- **Job seekers** looking for roles in a familiar, JobVision-like browse experience (search-first landing, split job list + detail)
- **Employers / hiring teams** who need a simple company profile, job posts, and an applicant inbox
- **Developers** implementing or demoing the marketplace stack locally

---

## Core features (MVP)

### Authentication & accounts
- Separate **seeker** and **employer** registration
- Email/password login with **JWT** (access + refresh)
- Password reset (email via Mailpit in local Docker)
- Role-based API and UI guards (seeker vs employer)
- Email uniqueness across roles

### Job seeker
- Profile: name, headline, location, bio
- Skills from a **seeded catalog** only
- PDF resume upload / download
- Public job browse, search, filters, save jobs (client store)
- Apply to open jobs (profile completeness gate)
- Application history and status tracking
- **AI match:** “چرا مناسب من است؟” on job detail (Groq when configured; heuristic fallback otherwise)

### Employer
- Company profile created at registration
- Create / update jobs; **close** jobs (not hard-delete)
- Attach required skills from the catalog
- Company-wide applicant inbox; filter by job/status
- Update application status with history
- View applicant resume when authorized

### Public / marketing
- Landing with search-first hero
- Public job list & detail (no login required to browse)
- Company public profile pages
- Static pages (about, FAQ, contact, terms, privacy, how-it-works)

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js **15.5.18** (App Router), React 19, TypeScript, Tailwind, shadcn/ui, TanStack Query, Zustand, Zod |
| Backend | Django **6**, Django REST Framework, SimpleJWT, drf-spectacular (Swagger) |
| Database | PostgreSQL **16** (Docker Compose) |
| Email (local) | Mailpit (optional Docker service) |
| AI (demo) | Groq chat API (optional); offline fallback without a key |
| Docs / process | BMad planning artifacts under `docs/` |

### Architecture style
- **Modular monolith** — Django apps by domain (`accounts`, `profiles`, `skills`, `companies`, `jobs`, `applications`, `reference_data`, `core`)
- **REST API** under `/api/v1/`
- Frontend talks to the API via Axios; JWT stored in the client for local MVP
- DB aligned with **Green Bank** standards: audit/soft-delete columns, schema-style table names, reference tables for enums (role, status, employment type, etc.)

---

## Domain model (high level)

```text
User (role → reference_data.user_role)
 ├── JobSeekerProfile ── ProfileSkill ── Skill
 │                    └── Resume (PDF)
 └── Company (employer)
      └── Job ── JobSkill ── Skill
           └── Application ── snapshot (JSON at apply time)
                └── ApplicationStatusHistory
```

- **Skills** are platform-maintained (seeded migrations), not user-created.
- **Application.snapshot** freezes seeker data at apply time for fair employer review.
- **Job status** is open/closed; applications move through applied → under_review → accepted/rejected.

---

## Repository layout

```text
jobplatform/
├── HOW_TO_RUN.md          # Complete local setup & run guide
├── README.md              # This file — product + setup overview
├── docker-compose.yml     # Postgres (+ optional Mailpit)
├── backend/               # Django 6 + DRF API
│   ├── accounts/          # Auth, users, JWT, password reset
│   ├── profiles/          # Seeker profile, skills, resume
│   ├── skills/            # Skill catalog
│   ├── companies/         # Employer company + public company
│   ├── jobs/              # Public/employer jobs, AI match, demo seed
│   ├── applications/      # Apply flow, inbox, status
│   ├── reference_data/    # Lookup tables (roles, statuses, …)
│   └── core/              # Permissions, middleware, exceptions
├── frontend/              # Next.js App Router UI (Persian RTL)
├── docs/                  # PRD, architecture, epics, implementation notes
└── design-artifacts/      # UX wireframes & page specs
```

---

## Demo accounts (after seed)

```powershell
cd backend
python manage.py seed_demo_data
```

| Role | Email | Password |
|------|-------|----------|
| Seeker | `demo.seeker@jobplatform.local` | `DemoPass123!` |
| Employer | `demo.employer.digikala@jobplatform.local` | `DemoPass123!` |

Also seeds sample companies (Digikala, Snapp, Tapsi, Café Bazaar, Torob) and open jobs for browsing and AI-match demos.

---

## Prerequisites

- **Docker Desktop** installed and **running**
- Python **3.12+**
- Node.js **20+**
- PostgreSQL via Docker (recommended) or local install

---

## Quick start

Run each block in **its own terminal** (or one command at a time). Windows PowerShell **5.x** does not support `&&`.

For the full guide (env vars, troubleshooting, daily workflow), use [`HOW_TO_RUN.md`](HOW_TO_RUN.md).

### Windows (PowerShell)

**Terminal 1 — database:**

```powershell
docker compose up -d postgres
```

**Terminal 2 — backend:**

```powershell
cd backend
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver
```

**Terminal 3 — frontend:**

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| UI | [http://localhost:3000](http://localhost:3000) |
| API | [http://localhost:8000/api/v1/](http://localhost:8000/api/v1/) |
| Swagger (`DEBUG=True`) | [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/) |
| Health | [http://localhost:8000/api/v1/health/](http://localhost:8000/api/v1/health/) |

### macOS / Linux (summary)

```bash
docker compose up -d postgres

cd backend
cp .env.example .env
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver

# new terminal
cd frontend
cp .env.local.example .env.local
npm install && npm run dev
```

### Recreate Postgres (if credentials fail)

```powershell
docker stop jobplatform-postgres
docker rm jobplatform-postgres
docker compose up -d postgres
```

Then re-run `migrate` and `seed_demo_data`.

---

## Environment variables

| File | Purpose |
|------|---------|
| `backend/.env.example` → `.env` | `SECRET_KEY`, `DATABASE_URL`, CORS, email, optional `GROQ_API_KEY` |
| `frontend/.env.local.example` → `.env.local` | `NEXT_PUBLIC_API_URL` (default `http://localhost:8000/api/v1`) |

Do **not** commit `.env` or `.env.local`.

Optional AI:

```env
GROQ_API_KEY=           # free key from https://console.groq.com — empty = offline fallback
GROQ_MODEL=llama-3.1-8b-instant
```

---

## Docker Compose services

| Service | Ports | Notes |
|---------|--------|--------|
| `postgres` | `5432` | DB/user/password: `jobplatform` |
| `mailpit` | `8025` (UI), `1025` (SMTP) | Optional local email catcher |

```bash
docker compose up -d          # start
docker compose down           # stop
docker compose down -v        # stop and wipe DB volume
```

Default connection string:

```text
postgresql://jobplatform:jobplatform@127.0.0.1:5432/jobplatform
```

---

## Verification checklist

1. `python manage.py check` — no issues  
2. `python manage.py migrate` — succeeds  
3. `python manage.py runserver` — port 8000  
4. `npm run dev` — port 3000  
5. `GET /api/v1/` — API ok  
6. `GET /api/v1/health/` — database ok  
7. `GET /api/v1/skills/` — seeded catalog (≥20 skills)  
8. Swagger at `/api/docs/` with `DEBUG=True`  
9. Login as demo seeker → browse jobs → AI match button  
10. CORS: request with `Origin: http://localhost:3000` returns allow header  

```powershell
curl -i -H "Origin: http://localhost:3000" http://127.0.0.1:8000/api/v1/
```

---

## Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py test --noinput
```

---

## Planning & design docs

| Path | Contents |
|------|----------|
| `docs/planning-artifacts/` | PRD, architecture, epics, readiness reports |
| `docs/implementation-artifacts/` | Story notes, sprint status, retros |
| `docs/green-bank-db-migration.md` | DB standards migration notes |
| `design-artifacts/` | UX wireframes and page specs |

Canonical product requirements and technical decisions live under `docs/planning-artifacts/` (FR-1–FR-32 style requirements, architecture ADRs).

---

## Out of scope (this MVP)

- Production hosting / CI deploy pipelines  
- Real SSO (Google/LinkedIn) — schema may exist; routes not shipped  
- Email verification gate at register  
- Paid plans, messaging, advanced matching/recommendation engines  
- Mobile native apps  

---

## License / status

Internal MVP under active development. Local-first; not a production deployment guide.
