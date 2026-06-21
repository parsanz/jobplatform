# Spine Pair Review — JobPlatform

## Overall verdict

The spine pair is **adequate for epic/story handoff** with clear IA, shadcn discipline, and strong public/seeker/employer coverage. **UJ-3 (Alex / skills foundation) is missing as a named Key Flow**, and several hierarchy components (`EmptyState`, `ErrorState`, auth surfaces) lack paired DESIGN + EXPERIENCE specs. No visual mocks is acceptable for MVP if explicitly logged; add failure paths to UJ-1/UJ-2 flows before implementation.

## 1. Flow coverage — thin

**Checked:** PRD UJ-1, UJ-2, UJ-3 against EXPERIENCE.md Key Flows.

### Findings

- **high** UJ-3 not represented (EXPERIENCE § Key Flows) — Flow 3 covers FR-15 guest browse, not **UJ-3 Alex builds Skills for future AI matching**. *Fix:* Add Flow 4 with protagonist Alex, catalog selection on profile, employer JobSkills overlap, climax = skills saved and visible on job detail.
- **medium** UJ-1 missing PRD edge case (EXPERIENCE Flow 1) — No failure path for duplicate email / cross-role registration attempt. *Fix:* Add step or sub-flow after register attempt.
- **medium** UJ-2 missing edge case (EXPERIENCE Flow 2) — PRD edge: apply after job closed. *Fix:* Add employer close job + seeker stale-tab error beat.
- **low** Climax beats implicit — Flows 1–2 lack an explicit labeled climax moment per rubric. *Fix:* One sentence per flow: "Climax: Application shows Applied" / "Climax: candidate Accepted."

## 2. Token completeness — adequate

**Checked:** DESIGN.md frontmatter colors, typography, rounded, spacing, components; prose hex pairs.

### Findings

- **medium** `success-tonal` not in YAML `components` or `colors` (DESIGN § Colors, § Components) — Accepted badge references Tailwind class in prose only. *Fix:* Add `colors.success` / `success-foreground` tokens with hex for light/dark.
- **medium** No documented contrast ratios (DESIGN § Colors) — WCAG AA for `{colors.primary}` on `#FFFFFF` and accent combinations not verified. *Fix:* Note minimum contrast target or verified ratio in Accessibility Floor cross-ref.
- **low** EXPERIENCE rarely uses `{path.to.token}` syntax — Inheritance from DESIGN spec convention thin. *Fix:* Reference `{colors.primary}`, `{spacing.page-padding-x}` in layout rules where load-bearing.

## 3. Component coverage — adequate

**Checked:** Names in hierarchy, Component Patterns table, DESIGN.md compositions.

### Findings

- **high** `EmptyState` and `ErrorState` (EXPERIENCE § Component Hierarchy) — Listed as shared feature components but **no** DESIGN.md composition and **no** Component Patterns row. *Fix:* Specify visual (icon, title, body, CTA) and when used (empty jobs, API error).
- **medium** `AuthForm` (hierarchy auth/*) — No behavioral or visual spec beyond generic Input/Form. *Fix:* One row: shared fields, error placement, submit loading state.
- **medium** Naming drift: `ApplicationRow` (hierarchy seeker) vs `ApplicantRow` (DESIGN + employer) — Downstream confusion. *Fix:* Standardize on `ApplicantRow` / `ApplicationListRow` with role context.
- **low** `JobDetailHeader`, `JobSkillsBadges`, `Pagination` — In hierarchy only. *Fix:* Brief pattern rows or merge into JobDetailPage behavior.

## 4. State coverage — adequate

**Checked:** Each IA route from Route Map vs State Patterns table.

### Findings

- **medium** Auth surfaces (`/login`, register, reset) — No loading, invalid credentials, or reset-token-expired states. *Fix:* Add rows to State Patterns.
- **medium** Wrong-role / 403 route guard (seeker hits `/employer/*`) — Not listed. *Fix:* State: "Permission denied" → redirect + Toast.
- **medium** Employer `/employer/jobs` empty — No "no jobs posted yet" state. *Fix:* EmptyState + Post job CTA.
- **low** Landing `/` — No cold-load or empty featured jobs state. *Fix:* Optional skeleton + CTA to browse.

## 5. Visual reference coverage — adequate

**Checked:** `mockups/`, `wireframes/`, `imports/` (none present).

### Findings

- **low** No visual artifacts (workspace root) — Acceptable for fast-path MVP if documented. *Fix:* Add EXPERIENCE note: "All surfaces spine-only; no mockups in workspace. Build from Page Layouts ASCII."

## 6. Bloat & overspecification — strong

No significant overspecification; Page Layouts ASCII appropriate for handoff. UX → Epic Handoff is useful, not bloat.

## 7. Inheritance discipline — adequate

### Findings

- **high** UJ naming: PRD **UJ-3** ≠ EXPERIENCE Flow 3 (FR-15) — See Flow coverage.
- **medium** Glossary terms (Job Seeker, Employer, Application Status) used informally but no shared glossary section in spines. *Fix:* Optional short glossary in EXPERIENCE Foundation for verbatim terms.
- **low** `sources` in DESIGN omits EXPERIENCE path; EXPERIENCE includes DESIGN — acceptable asymmetry.

## 8. Shape fit — adequate

### Findings

- **medium** Missing **Inspiration & Anti-patterns** (EXPERIENCE) — Triggered for consumer marketplace; would anchor shadcn-inherit posture (e.g. reject infinite scroll, gamification). *Fix:* Add section with 2–3 lifts and 2–3 rejects.
- **low** Section order: Voice and Tone appears after Responsive (EXPERIENCE) — Canonical order prefers Voice after IA. *Fix:* Reorder on Update pass.
- **strong** DESIGN.md canonical section order present.
- **strong** Required EXPERIENCE sections largely present (Foundation, IA, Component Patterns, States, Interaction, A11y, Key Flows, Responsive).

## Mechanical notes

- No `mockups/`, `wireframes/`, `.working/` directories.
- DESIGN `status: final` — validation does not change spines per Validate mode.
- FR-27 company inbox documented at `/employer/applicants` — aligns with PRD.
- Tabs listed as optional for employer — clarify per-job vs inbox navigation in IA to avoid duplicate surfaces.
