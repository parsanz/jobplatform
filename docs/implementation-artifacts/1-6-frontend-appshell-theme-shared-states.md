---
baseline_commit: NO_VCS
story_key: 1-6-frontend-appshell-theme-shared-states
---

# Story 1.6: Frontend AppShell, Theme & Shared States

Status: done

## Story

As a user,
I want consistent navigation shell and design tokens,
so that all pages feel cohesive (UX-DR1, UX-DR4, UX-DR12).

## Acceptance Criteria

1. **Given** Next.js 15.5.18 app with shadcn initialized, **when** theme is extended with DESIGN colors (`primary`, `accent`, `success`), **then** global tokens reflect those values.
2. **Given** shared layout, **when** pages render, **then** `AppShell` shows header/footer and wraps main content.
3. **And** shared `EmptyState` and `ErrorState` components match DESIGN compositions.
4. **And** `package.json` remains pinned to Next.js 15.5.18.

## Tasks / Subtasks

- [x] **Theme tokens** (AC: 1)
  - [x] Updated `globals.css` color tokens for `primary`, `accent`, `success` in light/dark modes
  - [x] Exposed `--color-success` and `--color-success-foreground` in `@theme inline`

- [x] **AppShell layout** (AC: 2)
  - [x] Added `AppShell` component with public nav/header/footer
  - [x] Wired `AppShell` into root layout
  - [x] Updated root metadata title/description to JobPlatform

- [x] **Shared states** (AC: 3)
  - [x] Added reusable `EmptyState` component
  - [x] Added reusable `ErrorState` component
  - [x] Updated home page to demonstrate both components in shell

- [x] **Version guard** (AC: 4)
  - [x] Verified `frontend/package.json` still pins `next: 15.5.18`

## Dev Notes

### Epic context (Epic 1 — Foundation)

This story finishes Epic 1 frontend foundation only. No auth/register flows and no seeker/employer route groups yet.

### Previous story intelligence (1.5)

[Source: `docs/implementation-artifacts/1-5-base-permissions-role-classes.md`]

- Backend auth/permissions are now stable and can be consumed by future frontend stories.
- Public API routes remain available for browse shell stubs.

### Design compliance

[Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/DESIGN.md`]

- Primary: `#1E3A5F` (dark `#5B8DEF`)
- Accent: `#0D9488` (dark `#2DD4BF`)
- Success: `#059669` (dark `#34D399`)
- Empty/Error states use icon + title + descriptive body + optional CTA/retry.

### Experience compliance

[Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md`]

- App shell includes public nav links and footer.
- Empty and error states are reusable shared components.

### Validation notes

- `npm run lint` passes after ESLint flat-config compatibility fix for Next.js.

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 1.6]
- [Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/DESIGN.md`]
- [Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md`]

## Dev Agent Record

### Agent Model Used

Codex 5.3

### Debug Log References

- Frontend lint now passes with `FlatCompat`-based `eslint.config.mjs` for `next/core-web-vitals` and `next/typescript`.

### Completion Notes List

- Added AppShell layout and wired it into root app layout.
- Added shared `EmptyState` and `ErrorState` components and used them in `src/app/page.tsx`.
- Extended theme tokens with JobPlatform brand colors from DESIGN.md.
- Verified Next.js version pin remains 15.5.18.
- Added mobile navigation toggle and skip-link accessibility improvements to `AppShell`.
- Hardened `EmptyState` CTA rendering to only show actionable buttons.

### File List

- `frontend/src/components/layout/app-shell.tsx` (new)
- `frontend/src/components/shared/empty-state.tsx` (new)
- `frontend/src/components/shared/error-state.tsx` (new)
- `frontend/src/app/layout.tsx` (modified)
- `frontend/src/app/page.tsx` (modified)
- `frontend/src/app/globals.css` (modified)
- `docs/implementation-artifacts/1-6-frontend-appshell-theme-shared-states.md` (new)
- `docs/implementation-artifacts/sprint-status.yaml` (modified)

### Change Log

- 2026-06-02: Story 1.6 - app shell, brand tokens, and shared empty/error states implemented.
- 2026-06-02: Addressed review findings with mobile navigation, CTA guard, and accessibility/font token fixes.
- 2026-06-02: Resolved frontend ESLint config error (`nextVitals is not iterable`); lint is green.
