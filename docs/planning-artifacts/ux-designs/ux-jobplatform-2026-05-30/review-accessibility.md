# Accessibility Review — JobPlatform UX Spines

## Overall verdict

**Adequate floor for WCAG 2.1 Level A** as claimed, but several implementation-critical gaps: status UI, form errors on auth, focus management for Dialog/Sheet stacks, and resume download link semantics need explicit rules before dev stories.

## Findings

- **high** Resume "View resume" opens new tab (EXPERIENCE § Employer inbox) — Must be a proper link with discernible name ("View resume for {name}") and warning if PDF opens in browser; keyboard accessible. *Fix:* Add Interaction Primitive for document links.
- **high** Status change via `Select` on ApplicantRow — Screen reader must announce current status + available transitions; avoid unlabeled Select. *Fix:* Use `Select` with `aria-label="Application status for {name}"` or radio group pattern documented.
- **medium** ApplyBar sticky on mobile — Ensure sticky bar does not trap focus or obscure focused content; z-index + focus order documented. *Fix:* Note focus returns to main content after Dialog close.
- **medium** SkillPicker Popover + Command — Requires arrow-key operability and `aria-expanded` on trigger; not specified. *Fix:* Add to Component Patterns referencing shadcn Command a11y defaults.
- **medium** Color contrast not verified in DESIGN.md — Primary navy and accent teal on white need AA check (4.5:1 body, 3:1 large text). *Fix:* Add contrast note or adjust tokens.
- **low** Toast `aria-live="polite"` specified — Good; ensure only one Toast region globally.
