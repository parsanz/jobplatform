# How to Run JobPlatform Locally

Complete guide for running **backend (Django)** and **frontend (Next.js)** on your machine, including **Docker / PostgreSQL**, env files, migrations, demo seed data, and common fixes.

This project does **not** run Django or Next.js inside Docker by default. Docker is used for **PostgreSQL** (and optionally **Mailpit** for emails). The API and UI run on your host.

---

## What you will run

| Piece | How | Default URL |
|-------|-----|-------------|
| PostgreSQL | Docker Compose | `localhost:5432` |
| Mailpit (optional) | Docker Compose | UI `http://localhost:8025`, SMTP `localhost:1025` |
| Django API | Python venv + `runserver` | `http://localhost:8000` |
| Next.js app | `npm run dev` | `http://localhost:3000` |

You need **3 terminals** once everything is set up:

1. Docker (Postgres) — usually left running in background  
2. Backend  
3. Frontend  

---

## Prerequisites

Install these before starting:

| Tool | Version | Notes |
|------|---------|--------|
| **Docker Desktop** | Latest stable | Must be **installed and running** before `docker compose` |
| **Python** | 3.12+ (3.14 works in this repo) | For Django backend |
| **Node.js** | 20+ (LTS recommended) | For Next.js frontend |
| **npm** | Comes with Node | Used in `frontend/` |
| **Git** | Any recent | Clone / pull the repo |

### Check versions

**PowerShell / bash:**

```powershell
docker --version
docker compose version
python --version
node --version
npm --version
```

### Windows notes

- Prefer **PowerShell**. Windows PowerShell **5.x** does not support `&&` — run commands **one line at a time**, or use **PowerShell 7+** / **Git Bash**.
- If `Activate.ps1` is blocked:  
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- Docker Desktop must show as **Running** in the system tray.

### macOS / Linux notes

- Use `source .venv/bin/activate` instead of `.\.venv\Scripts\Activate.ps1`.
- Use `cp` instead of `Copy-Item`.

---

## 1. Get the code

```powershell
git clone <your-repo-url> jobplatform
cd jobplatform
```

If you already have the repo:

```powershell
cd jobplatform
git pull
```

---

## 2. Start PostgreSQL with Docker

From the **project root** (`jobplatform/`):

```powershell
docker compose up -d postgres
```

Check it is healthy:

```powershell
docker ps
docker compose ps
```

You should see container `jobplatform-postgres` on port **5432**.

### Default database credentials

These must match `backend/.env` / `DATABASE_URL`:

| Setting | Value |
|---------|--------|
| Host | `127.0.0.1` / `localhost` |
| Port | `5432` |
| Database | `jobplatform` |
| User | `jobplatform` |
| Password | `jobplatform` |
| URL | `postgresql://jobplatform:jobplatform@127.0.0.1:5432/jobplatform` |

### Optional: Mailpit (password-reset emails)

```powershell
docker compose up -d mailpit
```

- Web UI: [http://localhost:8025](http://localhost:8025)  
- SMTP: `localhost:1025` (already the default in `.env.example`)

### Useful Docker commands

```powershell
docker compose up -d              # start services defined in compose
docker compose stop               # stop without deleting data
docker compose down               # stop and remove containers
docker compose down -v            # stop and DELETE the database volume (full DB reset)
docker logs jobplatform-postgres  # view Postgres logs
```

### Fix: wrong / old Postgres container

If login or migrate fails with auth errors:

```powershell
docker stop jobplatform-postgres
docker rm jobplatform-postgres
docker compose up -d postgres
```

Then re-run migrations (and seed) from the backend section.

### Alternative: local PostgreSQL (no Docker)

Create a DB/user matching `DATABASE_URL`, or edit `backend/.env` to match your install:

```bash
createdb jobplatform
# create role/password as needed
```

---

## 3. Backend (Django + DRF)

### 3.1 Create virtualenv and install deps

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**macOS / Linux:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3.2 Environment file

```powershell
Copy-Item .env.example .env
```

Edit `backend/.env` if needed. Important variables:

| Variable | Purpose |
|----------|---------|
| `SECRET_KEY` | Django + JWT signing (use a long random value for real use) |
| `DEBUG` | `True` for local Swagger and detailed errors |
| `DATABASE_URL` | Postgres connection (must match Docker) |
| `CORS_ALLOWED_ORIGINS` | Must include `http://localhost:3000` |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` |
| `FRONTEND_URL` | Used in password-reset links |
| `EMAIL_HOST` / `EMAIL_PORT` | Mailpit defaults: `localhost` / `1025` |
| `GROQ_API_KEY` | Optional AI match feature ([Groq](https://console.groq.com)); leave empty for offline heuristic fallback |
| `GROQ_MODEL` | Default `llama-3.1-8b-instant` |

**Do not commit** `backend/.env` (it is gitignored).

### 3.3 Migrate database

With Postgres running and venv active:

```powershell
python manage.py migrate
```

This creates tables and seeds the **skills catalog** and **reference_data** lookups.

### 3.4 Seed demo companies and jobs (recommended)

```powershell
python manage.py seed_demo_data
```

Idempotent (safe to re-run). Creates sample Iranian companies, open jobs, and demo users.

| Role | Email | Password |
|------|-------|----------|
| Job seeker | `demo.seeker@jobplatform.local` | `DemoPass123!` |
| Employer (Digikala) | `demo.employer.digikala@jobplatform.local` | `DemoPass123!` |
| Other employers | `demo.employer.snapp@…`, `tapsi@…`, `cafe@…`, `torob@…` | `DemoPass123!` |

Options:

```powershell
python manage.py seed_demo_data --flush-demo
python manage.py seed_demo_data --password "YourPass123!"
```

### 3.5 Run the API server

```powershell
python manage.py runserver
```

Default: [http://127.0.0.1:8000](http://127.0.0.1:8000)

| Endpoint | Description |
|----------|-------------|
| [http://127.0.0.1:8000/api/v1/](http://127.0.0.1:8000/api/v1/) | API stub |
| [http://127.0.0.1:8000/api/v1/health/](http://127.0.0.1:8000/api/v1/health/) | Health + DB check |
| [http://127.0.0.1:8000/api/docs/](http://127.0.0.1:8000/api/docs/) | Swagger UI (`DEBUG=True` only) |
| [http://127.0.0.1:8000/api/schema/](http://127.0.0.1:8000/api/schema/) | OpenAPI schema |
| [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) | Django admin |

Keep this terminal open while developing.

### 3.6 Backend tests (optional)

```powershell
python manage.py test --noinput
```

Requires Postgres reachable (same as migrate).

---

## 4. Frontend (Next.js)

Open a **new terminal**. Do not reuse the backend venv for this.

### 4.1 Install and configure

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
```

`frontend/.env.local` should contain:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Change this only if the API runs on another host/port.

**Do not commit** `.env.local`.

### 4.2 Run the UI

```powershell
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

### 4.3 Production-like frontend build (optional)

```powershell
npm run build
npm run start
```

---

## 5. End-to-end smoke checklist

With Docker Postgres, backend, and frontend all running:

1. [http://localhost:8000/api/v1/health/](http://localhost:8000/api/v1/health/) → `{"status":"ok","database":"ok"}` (shape may vary slightly)  
2. [http://localhost:8000/api/v1/skills/](http://localhost:8000/api/v1/skills/) → paginated skills  
3. [http://localhost:3000](http://localhost:3000) → landing / browse loads  
4. Log in as `demo.seeker@jobplatform.local` / `DemoPass123!`  
5. Open **فرصت‌های شغلی** (`/jobs`), select a job  
6. Click **چرا مناسب من است؟** (AI match — uses Groq if `GROQ_API_KEY` is set, otherwise local fallback)  
7. Log in as an employer demo account → company / jobs area works  

CORS check from shell:

```powershell
curl -i -H "Origin: http://localhost:3000" http://127.0.0.1:8000/api/v1/
```

Expect header `Access-Control-Allow-Origin: http://localhost:3000`.

---

## 6. Daily workflow (after first setup)

```powershell
# Terminal / background — if Postgres is not already up
docker compose up -d postgres

# Terminal 2 — backend
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver

# Terminal 3 — frontend
cd frontend
npm run dev
```

After pulling new code:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data   # optional if you want fresh demo rows

cd ..\frontend
npm install
```

---

## 7. Project layout (relevant parts)

```text
jobplatform/
├── docker-compose.yml      # Postgres + Mailpit
├── HOW_TO_RUN.md           # this file
├── README.md               # shorter overview
├── backend/
│   ├── .env.example        # copy to .env
│   ├── .env                # local secrets (gitignored)
│   ├── manage.py
│   ├── requirements.txt
│   ├── config/             # Django settings, URLs
│   ├── accounts/           # auth, users
│   ├── companies/
│   ├── jobs/               # public jobs + seed_demo_data + AI match
│   ├── applications/
│   ├── profiles/
│   ├── skills/
│   └── reference_data/
└── frontend/
    ├── .env.local.example  # copy to .env.local
    ├── package.json
    └── src/                # Next.js App Router UI
```

---

## 8. Troubleshooting

### `Connection refused` on port 5432

- Docker Desktop is not running, or Postgres container is down.  
- Fix: start Docker Desktop → `docker compose up -d postgres`.

### `password authentication failed for user "jobplatform"`

- Old container with different credentials.  
- Fix: recreate container (see section 2), then `migrate` again.

### `migrate` history / Green Bank migration errors

Fresh local DB is safest during schema transitions:

```powershell
docker compose down -v
docker compose up -d postgres
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py seed_demo_data
```

**Warning:** `-v` deletes all local DB data.

### Frontend cannot call API / CORS errors

- Backend must be on `8000` and running.  
- `NEXT_PUBLIC_API_URL` must be `http://localhost:8000/api/v1`.  
- `CORS_ALLOWED_ORIGINS` in `backend/.env` must include `http://localhost:3000`.  
- Restart both servers after changing env files.

### Port already in use

- `8000` or `3000` or `5432` taken by another process.  
- Stop the other app, or run Django on another port:  
  `python manage.py runserver 8001`  
  and update `NEXT_PUBLIC_API_URL` / CORS accordingly.

### AI match always uses “fallback”

- `GROQ_API_KEY` empty or invalid in `backend/.env`.  
- Restart `runserver` after setting the key.  
- Fallback still works for demos without a key.

### `npm install` / Node engine errors

- Use Node **20+**. Check with `node --version`.

### Windows: venv activation blocked

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

---

## 9. Creating your own users (optional)

**Register in the UI** (seeker / employer register pages), or use Django shell:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py shell
```

```python
from accounts.models import User
User.objects.create_user("you@example.com", "StrongPass123!", role="job_seeker")
# or role="employer"
```

For employers, create a company in the app after login (or via admin).

Create a superuser for `/admin/`:

```powershell
python manage.py createsuperuser
```

---

## 10. Quick reference — all commands

**Root (Docker):**

```powershell
docker compose up -d postgres
docker compose up -d mailpit
docker compose down
docker compose down -v
```

**Backend:**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver
python manage.py test --noinput
```

**Frontend:**

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

---

## Support docs

- Shorter overview: [`README.md`](README.md)  
- Product / architecture: `docs/planning-artifacts/`  
- Green Bank DB notes: `docs/green-bank-db-migration.md`  

If something in this guide drifts from the repo, trust `backend/.env.example`, `frontend/.env.local.example`, and `docker-compose.yml` as the source of truth for defaults.
