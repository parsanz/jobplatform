---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/prd.md
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/addendum.md
workflowType: architecture
project_name: jobplatform
user_name: parsa
date: 2026-05-30
lastStep: 8
status: complete
completedAt: 2026-05-30
---

# Architecture Decision Document — JobPlatform

Authoritative technical architecture for MVP implementation. Derived from the final PRD (FR-1–FR-32) and addendum. **No application code** in this document — design and decisions only.

| Constraint | Decision |
|------------|----------|
| Deployment (MVP) | Local development only |
| Hosting | Undecided; not in MVP scope |
| Repo layout | `/backend/`, `/frontend/` |
| Implementation state | Greenfield domain logic; Django/Next scaffolds exist but models/APIs are empty |

---

## Project Context Analysis

### Requirements Overview

**Functional requirements:** 32 FRs across authentication (email/password, no verification), dual Role (`Job Seeker` / `Employer`), seeker Profile + predefined Skill catalog + PDF Resume, public job browse/search, authenticated apply with snapshot, employer Company (at registration), Job CRUD with close-not-delete, Application status machine, company-wide applicant inbox (FR-27), and Phase-2-ready auth/AI boundaries.

**Non-functional requirements:** API p95 targets (500–700 ms), private Resume storage, rate-limited auth endpoints, WCAG 2.1 A on core flows, structured logging without Resume bodies, health check endpoint.

**Scale & complexity:**

- **Primary domain:** Full-stack web (BFF-style Next.js + REST API)
- **Complexity:** Medium — two-sided marketplace, RBAC, file uploads, state machine, no real-time or payments
- **Estimated backend apps:** 5 domain apps + `config`
- **Estimated frontend route groups:** Public, seeker, employer

### Technical Constraints & Dependencies

| Source | Constraint |
|--------|------------|
| PRD | One email → one Role; immutable Role |
| PRD | Public browse; login only to apply |
| PRD | Application snapshot at apply time |
| PRD | Markdown job descriptions, sanitized render |
| Addendum | Django, DRF, PostgreSQL / Next.js, TS, React Query, Zustand, RHF, Zod, shadcn/ui |
| User | Next.js **15** (use **15.5.18** security patch line) |
| User | Local dev only; PostgreSQL local instance |

### Cross-Cutting Concerns

- **Authorization** — Role + object-level (Company, Job, Application, Resume)
- **File storage** — Resume PDFs (local filesystem MVP → S3-compatible path in Phase 2)
- **Validation** — Shared rules: password policy, PDF MIME/size, Application status transitions
- **API contract consistency** — JSON error shape, pagination, enum serialization
- **Observability** — Request ID, auth/apply/status audit logs
- **Future SSO** — `AuthProvider` linkage without breaking email users
- **Future AI** — Stable Skill IDs, Application snapshots, optional embedding columns later

---

## Technology Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Runtime (API) | Python 3.12+ | Matches Django 6 scaffold |
| Framework | Django 6.x + Django REST Framework | Per addendum |
| Database | PostgreSQL 16+ | Local `jobplatform` DB |
| Auth (MVP) | Email/password + JWT (access + refresh) | HttpOnly refresh optional later |
| API style | REST JSON `/api/v1/` | OpenAPI via drf-spectacular (recommended) |
| Frontend | Next.js **15.5.18**, React 19, TypeScript 5 | User requirement; pin patched 15.x |
| Data fetching | TanStack React Query v5 | Server state |
| Client UI state | Zustand v5 | Session shell, role, UI prefs |
| Forms | React Hook Form + Zod | Mirrors API validation |
| UI | shadcn/ui + Tailwind CSS 4 | Already initiated in `/frontend/` |
| Local files | Django `MEDIA_ROOT` | Resume PDFs; not served publicly |

**Note:** The repo frontend scaffold currently lists Next 16.x. Architecture standardizes on **Next.js 15.5.18** per product decision; align `package.json` during implementation.

---

## System Architecture

### High-Level Diagram

```mermaid
flowchart TB
  subgraph client [Browser]
    Next[Next.js 15 App Router]
  end

  subgraph frontend_layer [Frontend - localhost:3000]
    RQ[React Query]
    ZS[Zustand]
    RHF[RHF + Zod]
    Next --> RQ
    Next --> ZS
    Next --> RHF
  end

  subgraph backend_layer [Backend - localhost:8000]
    DRF[Django REST Framework]
    DJ[Django 6]
    DRF --> DJ
  end

  subgraph data [Data - Local]
    PG[(PostgreSQL)]
    FS[Media Storage - PDF]
  end

  Next -->|HTTPS JSON JWT| DRF
  DJ --> PG
  DJ --> FS
```

### Architectural Style

- **Modular monolith (backend)** — One deployable Django project; domain split by apps. No microservices for MVP.
- **Separate frontend** — Next.js talks to DRF over REST; no Django templates for product UI.
- **Thin BFF (optional)** — Next.js Route Handlers only if needed for cookie proxy; default: browser → DRF directly with CORS for local dev.

### Runtime Topology (Local MVP)

| Process | URL | Purpose |
|---------|-----|---------|
| `next dev` | `http://localhost:3000` | UI |
| `python manage.py runserver` | `http://localhost:8000` | API |
| PostgreSQL | `localhost:5432` | Persistence |
| Mail (dev) | Console backend / Mailpit | Password reset emails |

### Layer Responsibilities

| Layer | Owns |
|-------|------|
| **Next.js (public routes)** | Job browse, search, job detail (SSR/ISR for SEO-friendly lists) |
| **Next.js (seeker)** | Register/login, profile, skills picker, resume upload, applications |
| **Next.js (employer)** | Register/login, company settings, job editor, applicant inbox |
| **DRF** | Business rules, authorization, transitions, file ingest, pagination |
| **PostgreSQL** | Relational integrity, unique constraints (email, one apply per job) |
| **Media storage** | Opaque Resume files; download via authorized API only |

### Key Architectural Decisions

| ID | Decision | Rationale |
|----|----------|-----------|
| AD-1 | JWT access (short) + refresh (long) | Stateless API fits Next.js; Role in claims |
| AD-2 | Custom `User` model with `role` enum | FR-3, FR-28; not Django groups for MVP |
| AD-3 | Application snapshot JSON + FK to Resume | FR-30, FR-10; immutable apply-time view |
| AD-4 | `ApplicationStatusHistory` table | FR-24/26 audit without full event sourcing |
| AD-5 | Skill catalog table, seeded | FR-9; no user-created skills |
| AD-6 | Local `FileSystemStorage` for MVP | NFR-SEC-3; swap storage backend later |
| AD-7 | CORS allow `localhost:3000` | Local cross-origin |
| AD-8 | No Next.js middleware as sole auth guard | Security release note: enforce auth in DRF + UI route guards |

---

## Domain Design

### Bounded Contexts

```mermaid
erDiagram
  User ||--o| JobSeekerProfile : has
  User ||--o| EmployerCompany : owns
  JobSeekerProfile ||--o{ ProfileSkill : has
  JobSeekerProfile ||--o| Resume : has
  Skill ||--o{ ProfileSkill : referenced
  Company ||--o{ Job : posts
  Job ||--o{ JobSkill : requires
  Skill ||--o{ JobSkill : referenced
  Job ||--o{ Application : receives
  JobSeekerProfile ||--o{ Application : submits
  Application ||--o{ ApplicationStatusHistory : logs
  User ||--o{ AuthProviderLink : phase2
```

### Core Entities (Logical Model)

#### `accounts.User`

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID PK | |
| `email` | unique, indexed | Cross-role uniqueness (FR-3) |
| `password` | hashed | Django auth |
| `role` | enum: `job_seeker`, `employer` | Immutable MVP |
| `created_at` | timestamp | |

#### `accounts.PasswordResetToken` (or django built-in flow)

- Single-use, 24h expiry (FR-6)

#### `accounts.AuthProvider` (Phase 2 — schema present, unused MVP)

| Field | Notes |
|-------|-------|
| `user_id` | FK User |
| `provider` | `google`, `linkedin` |
| `provider_subject` | external ID |
| `linked_at` | |

Unique (`provider`, `provider_subject`). Email/password users have zero rows until SSO.

#### `profiles.JobSeekerProfile`

| Field | Notes |
|-------|-------|
| `user_id` | OneToOne, `role=job_seeker` |
| `full_name` | Required at registration |
| `headline`, `location`, `bio` | Optional |
| `resume_id` | FK nullable until upload |

#### `skills.Skill`

| Field | Notes |
|-------|-------|
| `id` | Stable PK for AI |
| `name` | Unique canonical label |
| `slug` | Optional, for filters |

Seed via migration/fixture (Python, React, SQL, Customer Service, etc.).

#### `profiles.ProfileSkill`

- (`profile_id`, `skill_id`) unique

#### `profiles.Resume`

| Field | Notes |
|-------|-------|
| `profile_id` | One active per profile MVP |
| `file` | FileField PDF |
| `original_filename` | |
| `size_bytes` | max 5_242_880 |
| `uploaded_at` | |

#### `companies.Company`

| Field | Notes |
|-------|-------|
| `owner_user_id` | OneToOne Employer |
| `name` | From registration |
| `description`, `website`, `location` | Editable |

#### `jobs.Job`

| Field | Notes |
|-------|-------|
| `company_id` | FK |
| `title`, `description_md` | Sanitize on write or render |
| `location`, `employment_type` | optional enum |
| `status` | `open`, `closed` |
| `published_at`, `updated_at` | |

#### `jobs.JobSkill`

- (`job_id`, `skill_id`) unique

#### `applications.Application`

| Field | Notes |
|-------|-------|
| `job_id`, `profile_id` | unique together |
| `status` | enum state machine |
| `applied_at`, `updated_at` | |
| `snapshot` | JSONB: name, headline, skills[], resume_file_id/ref |

#### `applications.ApplicationStatusHistory`

| Field | Notes |
|-------|-------|
| `application_id` | |
| `from_status`, `to_status` | |
| `changed_by_user_id` | Employer |
| `changed_at` | |

### Application Status State Machine

```
Applied --> Under Review --> Accepted (terminal)
   |              |
   +-> Rejected <-+
```

Enforced in a domain service `ApplicationStatusService.transition(application, new_status, actor)` — not in serializers alone.

### Domain Services (Backend)

| Service | Responsibility |
|---------|----------------|
| `RegistrationService` | Atomic User + Profile or User + Company |
| `ApplyService` | FR-8 gate, duplicate check, snapshot build |
| `JobQueryService` | Public browse, search, filters (open only default) |
| `ApplicantInboxService` | FR-25, FR-27 queries with company scope |
| `ResumeAccessService` | FR-13, FR-14 authorization |

### FR → Component Mapping

| FR group | Backend app | Frontend area |
|----------|-------------|---------------|
| FR-1–6, 32 | `accounts` | `(auth)/` routes |
| FR-7–8, 10–14 | `profiles`, `skills` | `seeker/profile` |
| FR-9, 11 | `skills`, `jobs` | shared `SkillPicker` |
| FR-15–17 | `jobs` | `(public)/jobs` |
| FR-18–19 | `companies` | `employer/company` |
| FR-20–21 | `jobs` | `employer/jobs` |
| FR-22–24 | `applications` | `seeker/applications` |
| FR-25–27 | `applications` | `employer/applicants` |
| FR-28 | `core.permissions` | route guards + API 403 handling |
| FR-29–31 | schema + docs | N/A MVP behavior |

---

## Authentication Design

### MVP Flow (Email / Password)

```mermaid
sequenceDiagram
  participant UI as Next.js
  participant API as DRF
  participant DB as PostgreSQL

  UI->>API: POST /api/v1/auth/register/seeker|employer
  API->>DB: Create User + Profile or Company
  API-->>UI: 201 + tokens (or login prompt)

  UI->>API: POST /api/v1/auth/login/
  API->>DB: Validate credentials
  API-->>UI: access + refresh JWT

  UI->>API: GET /api/v1/... (Authorization Bearer)
  API->>API: Validate JWT, role, object perms
  API-->>UI: 200 / 403
```

### JWT Claims (Access Token)

```json
{
  "sub": "<user_uuid>",
  "email": "user@example.com",
  "role": "job_seeker | employer",
  "exp": ...
}
```

- **Access TTL:** 15 minutes (local dev adjustable)
- **Refresh TTL:** 7 days; rotation recommended
- **Storage (frontend):** Access in memory (Zustand); refresh in `sessionStorage` for MVP local dev — document upgrade to HttpOnly cookie when hosting is chosen

### Registration Payloads

**Job Seeker** — `email`, `password`, `password_confirm`, `full_name`  
**Employer** — `email`, `password`, `password_confirm`, `company_name`

### Password Reset (FR-6)

1. `POST /api/v1/auth/password-reset/` — always 200  
2. Email with token link → Next.js page `/reset-password?token=`  
3. `POST /api/v1/auth/password-reset/confirm/`

### Authorization Matrix (Simplified)

| Action | Public | Job Seeker | Employer |
|--------|--------|------------|----------|
| Browse/search jobs | ✓ | ✓ | ✓ |
| Job detail | ✓ | ✓ | ✓ |
| Apply | — | ✓ (own) | — |
| Edit profile/resume | — | ✓ (own) | — |
| CRUD company/jobs | — | — | ✓ (own company) |
| View applicants/resume | — | — | ✓ (own company apps) |
| Download own resume | — | ✓ | — |

DRF: `IsAuthenticated` + custom `IsJobSeeker` / `IsEmployer` + object checks (`CompanyOwned`, `ApplicationOwnedByCompany`).

### Phase 2 SSO (Design Only)

- Add routes: `/api/v1/auth/oauth/google/start`, `/callback`, same for LinkedIn  
- On callback: find or create `AuthProvider` row; **do not** auto-merge if email exists with different provider without explicit linking UI  
- Keep email/password login path for existing users (FR-29)

### Email Verification (Phase 2)

- Add `email_verified_at` nullable on User; no gate in MVP (FR-32)

---

## API Strategy

### Conventions

| Topic | Standard |
|-------|----------|
| Base path | `/api/v1/` |
| Versioning | URL prefix; breaking changes → v2 |
| Format | JSON `application/json` |
| IDs | UUID in path `/{id}/` |
| Pagination | `?page=1&page_size=20` → `{ count, next, previous, results }` |
| Errors | `{ "type": "validation_error", "errors": [{ "field", "message", "code" }] }` |
| Enums | snake_case strings: `under_review`, `job_seeker` |
| Dates | ISO 8601 UTC in API; local display in UI |
| Filtering | `?status=applied&job_id=` for inbox |

### Representative Endpoints

#### Auth (`accounts`)

| Method | Path | Auth | FR |
|--------|------|------|-----|
| POST | `/auth/register/seeker/` | Public | FR-1 |
| POST | `/auth/register/employer/` | Public | FR-2 |
| POST | `/auth/login/` | Public | FR-4 |
| POST | `/auth/logout/` | User | FR-5 |
| POST | `/auth/token/refresh/` | Refresh | — |
| POST | `/auth/password-reset/` | Public | FR-6 |
| POST | `/auth/password-reset/confirm/` | Public | FR-6 |

#### Skills (`skills`)

| Method | Path | Auth | FR |
|--------|------|------|-----|
| GET | `/skills/` | Public | FR-9 |

#### Jobs (`jobs`) — public read

| Method | Path | Auth | FR |
|--------|------|------|-----|
| GET | `/jobs/` | Public | FR-15, FR-16 |
| GET | `/jobs/{id}/` | Public | FR-17 |

#### Seeker (`profiles`, `applications`)

| Method | Path | Auth | FR |
|--------|------|------|-----|
| GET/PATCH | `/me/profile/` | Seeker | FR-7 |
| PUT | `/me/profile/skills/` | Seeker | FR-10 |
| POST | `/me/resume/` | Seeker | FR-12 |
| GET | `/me/resume/download/` | Seeker | FR-13 |
| POST | `/jobs/{id}/apply/` | Seeker | FR-22 |
| GET | `/me/applications/` | Seeker | FR-23 |
| GET | `/me/applications/{id}/` | Seeker | FR-24 |

#### Employer (`companies`, `jobs`, `applications`)

| Method | Path | Auth | FR |
|--------|------|------|-----|
| GET/PATCH | `/me/company/` | Employer | FR-19 |
| POST | `/me/jobs/` | Employer | FR-20 |
| PATCH | `/me/jobs/{id}/` | Employer | FR-21 |
| GET | `/me/jobs/{id}/applications/` | Employer | FR-25 |
| GET | `/me/applications/` | Employer | FR-27 |
| PATCH | `/me/applications/{id}/status/` | Employer | FR-26 |
| GET | `/me/applications/{id}/resume/` | Employer | FR-14 |

#### System

| Method | Path | Auth | FR |
|--------|------|------|-----|
| GET | `/health/` | Public | NFR-OBS-2 |

### Apply Endpoint Behavior (FR-22)

1. Verify Job `open`  
2. Verify no existing Application (`profile`, `job`)  
3. Run completeness gate (FR-8)  
4. Build `snapshot` from Profile + ProfileSkills + Resume metadata  
5. Create Application `applied` + history row  

### Rate Limiting (NFR-SEC-2)

- `login`, `password-reset`: 10 req/min/IP (django-ratelimit or DRF throttle)

### API Documentation

- Generate OpenAPI 3 from DRF (`drf-spectacular`)  
- Export to `docs/api-contracts.md` when implementation stabilizes (placeholder today)

---

## State Management Strategy (Frontend)

### Division of Responsibility

| Concern | Tool | Examples |
|---------|------|----------|
| Server data | **React Query** | Job lists, profile, applications, applicants |
| Auth session | **Zustand** | `accessToken`, `role`, `userId`, `isAuthenticated` |
| Form state | **RHF + Zod** | Register, login, job form, status update |
| URL state | Next.js `searchParams` | Search query, filters, pagination |
| Ephemeral UI | React `useState` | Modals, toasts, upload progress |

### Zustand Store: `useAuthStore`

```
- accessToken: string | null
- role: 'job_seeker' | 'employer' | null
- user: { id, email, name? } | null
- setSession(tokens, user)
- clearSession()
```

Hydrate on app load via refresh token flow if access expired.

### React Query Keys (Convention)

```
['jobs', { q, location, skillId, page }]
['job', jobId]
['me', 'profile']
['me', 'applications']
['me', 'company']
['me', 'jobs']
['me', 'applications', { jobId?, status?, page }]
['skills', 'catalog']
```

- **Stale times:** Jobs list 60s; profile 5m; applications 30s (invalidate on mutation)  
- **Mutations:** invalidate related keys on apply, status change, resume upload

### Route Protection (App Router)

| Segment | Guard |
|---------|-------|
| `(public)/` | None |
| `(seeker)/` | `role === job_seeker` |
| `(employer)/` | `role === employer` |

Layout-level check reads Zustand; redirect to login with `?next=`. **Always** rely on API 403 as source of truth.

### Error Handling

- Axios/fetch interceptor: 401 → refresh once → fail → logout  
- 403 → toast "Not allowed"  
- 422 → map `errors[]` to RHF `setError`

---

## AI Readiness Strategy

MVP ships **no** AI inference. Architecture prepares data and integration boundaries for Phase 2.

### Phase 2 Capabilities (from PRD)

| Capability | Input data | Output |
|------------|------------|--------|
| Skill recommendations | ProfileSkills, JobSkills catalog | Suggested skills to add |
| Job matching | ProfileSkills vs JobSkills, snapshot history | Ranked jobs |
| Resume generation | Profile fields + skills | PDF stored like FR-12 |

### Data Foundations (MVP)

| Requirement | Implementation |
|-------------|----------------|
| Stable Skill IDs | `skills.Skill.id` UUID/int PK never reused |
| Apply snapshot | `Application.snapshot` JSONB immutable |
| Skill overlap queries | Index `(job_id, skill_id)`, `(profile_id, skill_id)` |
| Resume binary | File reference in snapshot + live FK |

### Optional Schema Hooks (Empty in MVP)

```text
-- Phase 2 only; migration-ready comments in architecture
skills.Skill.embedding vector(1536) NULL
applications.Application.match_score float NULL
profiles.JobSeekerProfile.ai_summary text NULL
```

Use pgvector extension when AI phase starts — not required for local MVP.

### Service Boundary for AI (Phase 2)

```mermaid
flowchart LR
  API[Django API]
  AI[AI Worker Service]
  PG[(PostgreSQL)]
  API -->|enqueue job| Queue[Redis/RQ]
  Queue --> AI
  AI --> PG
  AI -->|write PDF| FS[Media]
```

- MVP: no queue, no worker  
- Matching algorithm: batch or on-demand endpoint `/api/v1/me/recommended-jobs/` reading Skill overlap + future embeddings  
- Resume gen: async task writes new `Resume` row; notify via polling or email (Phase 2 UX)

### SSO + AI Interactions

- SSO does not change matching inputs (Profile/Skills still authoritative)  
- Generated resume replaces active Resume (same as manual upload FR-12)

---

## Folder Structure

### Repository Root

```text
jobplatform/
├── backend/                 # Django project
├── frontend/                # Next.js 15 app
├── docs/
│   ├── planning-artifacts/
│   │   ├── architecture.md  # this document
│   │   └── prds/...
│   └── api-contracts.md     # generated later from OpenAPI
├── docker-compose.yml       # optional: postgres + mailpit (recommended)
└── README.md
```

### Backend (`/backend/`)

```text
backend/
├── config/
│   ├── settings/
│   │   ├── base.py
│   │   ├── local.py          # DEBUG, CORS, media paths
│   │   └── test.py
│   ├── urls.py               # /api/v1/ includes
│   └── wsgi.py
├── core/
│   ├── permissions.py        # IsJobSeeker, IsEmployer, company scoping
│   ├── exceptions.py         # unified API exception handler
│   ├── pagination.py
│   └── throttling.py
├── accounts/
│   ├── models.py             # User, AuthProvider, PasswordReset
│   ├── serializers.py
│   ├── views.py              # auth endpoints
│   ├── services/registration.py
│   └── urls.py
├── profiles/
│   ├── models.py             # JobSeekerProfile, Resume, ProfileSkill
│   ├── serializers.py
│   ├── views.py
│   └── services/apply_gate.py
├── skills/
│   ├── models.py             # Skill
│   ├── fixtures/skills.json
│   └── views.py
├── companies/
│   ├── models.py             # Company
│   └── ...
├── jobs/
│   ├── models.py             # Job, JobSkill
│   ├── services/query.py
│   └── ...
├── applications/
│   ├── models.py             # Application, ApplicationStatusHistory
│   ├── services/status.py
│   └── ...
├── media/resumes/            # gitignored uploads
├── requirements/
│   ├── base.txt              # django, drf, psycopg, pillow, jwt, spectacular
│   └── local.txt
└── manage.py
```

Aligns with existing empty apps: `accounts`, `profiles`, `skills` (to add), `companies`, `jobs`, `applications`.

### Frontend (`/frontend/`)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx              # landing + job browse entry
│   │   │   ├── jobs/
│   │   │   │   ├── page.tsx          # list + search
│   │   │   │   └── [id]/page.tsx
│   │   │   └── layout.tsx
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/seeker/
│   │   │   ├── register/employer/
│   │   │   └── reset-password/
│   │   ├── (seeker)/
│   │   │   ├── layout.tsx            # role guard
│   │   │   ├── profile/
│   │   │   └── applications/
│   │   ├── (employer)/
│   │   │   ├── layout.tsx
│   │   │   ├── company/
│   │   │   ├── jobs/
│   │   │   │   ├── new/
│   │   │   │   └── [id]/edit/
│   │   │   └── applicants/           # FR-27 inbox
│   │   ├── layout.tsx
│   │   └── providers.tsx             # QueryClient, theme
│   ├── components/
│   │   ├── ui/                       # shadcn
│   │   ├── jobs/
│   │   ├── skills/SkillPicker.tsx
│   │   └── applications/
│   ├── lib/
│   │   ├── api/                      # typed client, axios instance
│   │   ├── auth/                     # token refresh
│   │   └── validations/              # zod schemas mirroring API
│   ├── hooks/
│   │   ├── use-jobs.ts
│   │   └── use-applications.ts
│   └── stores/
│       └── auth-store.ts
├── public/
├── .env.local                        # NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
└── package.json
```

---

## Implementation Patterns (Agent Consistency)

| Area | Rule |
|------|------|
| DB tables | snake_case plural: `application_status_histories` |
| API fields | snake_case JSON |
| TS types | camelCase in UI; map at API boundary |
| Django apps | One app per bounded context above |
| Tests | `backend/<app>/tests/test_<feature>.py` |
| Migrations | One app per migration chain; no cross-app circular FKs |
| Markdown jobs | `bleach` or `markdown` + allowlist on save |
| Status changes | Only through `ApplicationStatusService` |
| File upload | DRF `FileUploadParser`; validate PDF magic bytes + size |
| Logging | `structlog` or JSON logger; never log resume bytes |

---

## Data Retention (Architecture Default)

| Data | MVP policy |
|------|------------|
| Rejected applications | Retain indefinitely (local dev); revisit for GDPR before cloud |
| Closed jobs | Retain with applications |
| Deleted users | Defer account deletion API to Phase 2 |

---

## Local Development Setup (Reference)

| Step | Command / config |
|------|------------------|
| PostgreSQL | `createdb jobplatform` |
| Backend env | `DATABASE_URL`, `SECRET_KEY`, `MEDIA_ROOT`, `CORS_ALLOWED_ORIGINS=http://localhost:3000` |
| Frontend env | `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1` |
| Seed skills | `python manage.py loaddata skills` |
| Run | `runserver` + `next dev` |

---

## Validation Summary

| Check | Status |
|-------|--------|
| All FR-1–FR-32 mapped | ✓ |
| SSO extensibility (FR-29) | ✓ `AuthProvider` model |
| AI readiness (FR-30–31) | ✓ snapshot + catalog + Phase 2 boundary |
| NFRs addressed | ✓ perf, security, a11y, observability |
| User stack constraints | ✓ Django/DRF/Postgres, Next 15, RQ/Zustand/RHF/Zod/shadcn |
| No code generated | ✓ |
| Local deployment only | ✓ |

---

## Next Steps

1. **`bmad-create-epics-and-stories`** — Break FRs into implementable stories against this architecture  
2. **Align frontend** to Next.js 15.5.18 if staying on PRD stack  
3. **Implement backend** — models → migrations → serializers → permissions → URLs  
4. **Implement frontend** — public jobs → auth → seeker/employer dashboards  
5. **Generate** `docs/api-contracts.md` from OpenAPI when endpoints stabilize  

Invoke **`bmad-help`** for workflow routing.
