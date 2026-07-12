# Green Bank DB standards — migration guide

This project was updated to align with the Green Bank database standards (naming, common columns, reference tables, PK rules).

## What changed in code

- **`core/green_bank.py`** — shared audit + soft-delete columns (`created_at`, `created_by`, `updated_at`, `updated_by`, `is_deleted`, `row_number`, etc.)
- **`reference_data` app** — lookup tables for roles, statuses, employment types, auth providers (integer PK + `code` + `title_fa`)
- **Domain models** — UUID PKs use physical column names `{table}_id`; tables use schema-style names (`accounts.user`, `jobs.job`, `reference_data.skill`)
- **Enums** — application logic still uses string **codes** (`applied`, `open`, …); DB stores FKs to `reference_data.*`

## Apply migrations (required)

From `backend/` with your virtualenv activated:

```bash
pip install -r requirements.txt
python manage.py makemigrations reference_data accounts companies profiles skills jobs applications
python manage.py migrate
```

`reference_data/migrations/0001_initial.py` seeds lookup tables. `makemigrations` generates the Green Bank column/FK/table renames for domain apps.

For a **fresh local database** (recommended during this transition):

```bash
dropdb jobplatform   # or your DB name
createdb jobplatform
python manage.py migrate
```

## Verify

```bash
python manage.py test
```

## API compatibility

REST responses still expose:

- `user.role` as `"job_seeker"` / `"employer"`
- `job.status` as `"open"` / `"closed"`
- `application.status` as status codes
- `skill.id` as UUID (stable for frontend)

## Reference data seed

`reference_data/migrations/0001_initial.py` creates schema `reference_data` and seeds all lookup rows. Application code resolves by **`code`**, never by numeric reference IDs.
