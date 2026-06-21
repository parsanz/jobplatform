# Deferred Work

Items deferred during code review (not blocking current story).

## Deferred from: code review of 1-1-local-development-environment.md (2026-05-30)

- Split `config/settings/` into `base.py` + `local.py` per architecture — accepted single `settings.py` for Story 1.1.
- Add explicit OPTIONS preflight test for CORS — GET + `Origin` header test is enough for this story; expand in a later story if needed.

## Deferred from: code review of 1-2-api-health-core-error-format.md (2026-05-30)

- Rate-limit / abuse hardening for public probe endpoints — Epic 2 auth throttling.
- Map all DRF `APIException` subclasses to stable `type` values — expand as endpoints land.
- `_flatten_errors` max-depth guard for pathological payloads — low likelihood in MVP.
- Implement health as DRF `APIView` with `AllowAny` — function view meets AC.
- README security note for public health endpoint — optional ops doc.

## Deferred from: code review of 1-4-jwt-authentication-plumbing.md (2026-06-02)

- Existing local DBs may need reset after custom User introduction — migration-history risk for already-initialized local databases.

## Deferred from: code review of 1-5-base-permissions-role-classes.md (2026-06-02)

- Probe endpoints can reveal user role by design (`200` vs `403`) — acceptable for temporary test probes.
- Probe endpoints are production-routable; plan removal or gating once real role-protected feature endpoints exist.
