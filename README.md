# JobPlatform

Local development setup for the JobPlatform MVP (Django + DRF + PostgreSQL, Next.js 15.5.18).

## Prerequisites

- **Docker Desktop** must be installed AND **running** before starting containers
- Python 3.12+
- Node.js 20+
- PostgreSQL (or use Docker as provided)

## Quick start

Run each block in **its own terminal** (or run commands **one line at a time**). Do not paste bash `&&` chains into **Windows PowerShell 5.x** — it does not support `&&`. Use the PowerShell section below on Windows, or **PowerShell 7+** / **Git Bash** for `&&` syntax.

### Windows (PowerShell) — copy-paste friendly

**Terminal 1 — database (once):**

```powershell
docker compose up -d postgres
```

**Terminal 2 — backend:**

```powershell
cd backend
Copy-Item .env.example .env
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

If you do not have a venv yet: `python -m venv .venv` then activate as above.

**Terminal 3 — frontend:**

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

**Recreate Postgres container (if login fails):**

```powershell
docker stop jobplatform-postgres
docker rm jobplatform-postgres
docker compose up -d postgres
```

### 1. Database

**Option A — Docker (recommended)**

```bash
docker compose up -d postgres
```

If you have an older `jobplatform-postgres` container with different credentials, recreate it:

```bash
# macOS/Linux or PowerShell 7+
docker stop jobplatform-postgres && docker rm jobplatform-postgres
docker compose up -d postgres
```

Connection string (default):

```text
postgres://jobplatform:jobplatform@localhost:5432/jobplatform
```

**Option B — Local PostgreSQL**

```bash
createdb jobplatform
# Create role/password matching your .env, or use DATABASE_URL
```

Optional Mailpit (password-reset emails in later stories):

```bash
docker compose up -d mailpit
# Web UI: http://localhost:8025  SMTP: localhost:1025
```

### 2. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
python manage.py migrate
python manage.py runserver
```

API: [http://localhost:8000](http://localhost:8000)  
API v1 stub: [http://localhost:8000/api/v1/](http://localhost:8000/api/v1/)  
**Swagger UI (DEBUG only):** [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)  
OpenAPI schema: [http://localhost:8000/api/schema/](http://localhost:8000/api/schema/)

### 3. Frontend

```bash
cd frontend
copy .env.local.example .env.local   # Windows
# cp .env.local.example .env.local   # macOS/Linux
npm install
npm run dev
```

UI: [http://localhost:3000](http://localhost:3000)

## Environment variables

| File | Purpose |
|------|---------|
| `backend/.env.example` | Django `SECRET_KEY`, `DATABASE_URL`, CORS, hosts |
| `frontend/.env.local.example` | `NEXT_PUBLIC_API_URL` for API client |

Do **not** commit `.env` or `.env.local`.

## Verification checklist

1. From `backend`: `python manage.py check` — no issues
2. `python manage.py migrate` — succeeds against PostgreSQL `jobplatform`
3. `python manage.py runserver` — listens on port 8000
4. From `frontend`: `npm run dev` — listens on port 3000
5. Open `http://localhost:8000/api/v1/` — JSON `{"api":"v1","status":"ok"}`
6. `curl http://127.0.0.1:8000/api/v1/health/` — JSON `{"status":"ok","database":"ok"}`
7. `curl http://127.0.0.1:8000/api/v1/skills/` — paginated catalog (`name_en`, `name_fa`, `slug`; ≥20 skills after `migrate`)
8. **Swagger** (with `DEBUG=True`) — Health, Skills, Login, Refresh, and Me at [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/). User registration is Epic 2.

9. **JWT login** (create users via Django admin or shell first):

   ```powershell
   curl -X POST http://127.0.0.1:8000/api/v1/auth/login/ -H "Content-Type: application/json" -d "{\"email\":\"you@example.com\",\"password\":\"your-password\"}"
   ```

   Use the `access` token: `curl http://127.0.0.1:8000/api/v1/auth/me/ -H "Authorization: Bearer <access>"`

10. **CORS smoke test** (from repo root):

   ```bash
   curl -i -H "Origin: http://localhost:3000" http://localhost:8000/api/v1/
   ```

   Expect `Access-Control-Allow-Origin: http://localhost:3000` in the response headers.

## JWT auth (Story 1.4+)

After pulling Story 1.4, run `pip install -r requirements.txt` and `python manage.py migrate`.

Use a strong `SECRET_KEY` in `backend/.env` (32+ chars) to avoid JWT HMAC warnings during auth tests/runtime.

If `migrate` fails with inconsistent migration history (custom `accounts.User` added after first setup), reset the local DB:

```powershell
docker compose down -v
docker compose up -d postgres
cd backend
python manage.py migrate
```

Create a test user in Django admin (`/admin/`) or shell:

```python
from accounts.models import User
User.objects.create_user("you@example.com", "your-password", role="job_seeker")
```

## Docker Compose services

| Service | Ports | Notes |
|---------|-------|--------|
| `postgres` | 5432 | DB `jobplatform` / user `jobplatform` / password `jobplatform` |
| `mailpit` | 8025 (UI), 1025 (SMTP) | Optional; Story 2.4 password reset |

```bash
docker compose up -d          # start postgres (+ mailpit if desired)
docker compose down           # stop
docker compose down -v        # stop and remove DB volume
```

## Project layout

```text
jobplatform/
├── backend/          # Django 6 + DRF
├── frontend/         # Next.js 15.5.18 App Router
├── docs/             # Planning & implementation artifacts
└── docker-compose.yml
```

## Planning docs

Canonical specs live under `docs/planning-artifacts/` (PRD, architecture, epics, UX).

