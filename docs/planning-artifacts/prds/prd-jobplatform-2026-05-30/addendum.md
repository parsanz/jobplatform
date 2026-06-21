# Addendum — jobplatform PRD

Technical and implementation context that supports downstream architecture; not part of the capability-level PRD narrative.

## Tech stack (user-supplied)

| Layer | Choices |
|-------|---------|
| Backend | Django, DRF, PostgreSQL |
| Frontend | Next.js, TypeScript, React Query, Zustand, RHF + Zod, shadcn/ui |

## Authentication evolution

- **MVP:** Email/password; no email verification (users may apply/post immediately)
- **Phase 2:** Email verification; Google SSO, LinkedIn SSO — data model and auth flows should not block adding providers later

## Skills (MVP)

- Predefined platform catalog (common tech/business skills)
- Users select from catalog; no free-text Skill creation in UI

## AI (Phase 2)

Deferred from MVP: skill recommendations, job matching, resume generation. Database/schema should remain extensible for AI features without requiring MVP scope creep.
