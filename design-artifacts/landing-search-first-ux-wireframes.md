# UX Wireframes — Search-First Landing

**Project:** Jobino (جابینو)  
**Phase:** WDS Conceptual Sketching (UX)  
**Author:** Freya  
**Date:** 2026-06-10  
**Benchmark:** JobVision.ir  
**Emotional target:** Hopeful · Premium · Energetic  
**Direction:** Search-first (confirmed)

---

## 1. Information architecture

```
/ (Landing)
├── [AppShell header — unchanged]
├── §1 Search Hero          ← PRIMARY FOCUS (above fold)
├── §2 Featured Jobs Grid
├── §3 Employer CTA Band
├── §4 How It Works (compact)
├── §5 FAQ Teaser (dark)
└── [SiteFooter — tagline fix]
```

**Removed from landing flow:** `StatsStrip`, `AudienceCards`, triple-CTA hero.

---

## 2. Desktop wireframe (≥1024px, RTL)

Viewport reference: **1280×800** — hero + search fully visible without scroll.

```
┌────────────────────────────────────────────────────────────────────────────── AppShell ──┐
│  جابینو          فرصت‌ها   ورود   ثبت‌نام کارجو   [کارفرما: داشبورد]                    │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░ HERO ZONE — bg #F5F7FA (neutral) ░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·  │
│  · · · · · · · · · · · [faint dot map — decorative] · · · · · · · · · · · · · · · · · ·  │
│                                                                                          │
│                    ۱٬۲۴۰ آگهی استخدام در ۳۶۰ شهر                                         │
│                    ───── primary blue numbers ─────                                      │
│                                                                                          │
│                    دنبال چه شغلی می‌گردید؟                                                 │
│                    ───── h2, foreground, semibold ─────                                  │
│                                                                                          │
│     ┌─────────────────────────────────────────────────────────────────────────────┐    │
│     │  عنوان شغل یا شرکت 🔍  │  شهر 📍  │  گروه شغلی ▼  │  ┌──────────────────┐  │    │
│     │  [________________]    │ [______] │ [همه مهارت‌ها] │  │ جستجو در مشاغل   │  │    │
│     └─────────────────────────────────────────────────────────────────────────────┘    │
│                              white card, shadow-md, rounded-xl                           │
│                                                                                          │
│                    کارفرما هستید؟  آگهی خود را ثبت کنید →                                │
│                    ───── muted + primary link ─────                                        │
│                                                                                          │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  تازه‌ترین آگهی‌های شغلی برای شما ✦              [ مشاهده همه آگهی‌ها → ]                 │
│                                                                                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                          │
│  │ ♡        [جدید] │  │ ♡               │  │ ♡        [فوری] │                          │
│  │ توسعه‌دهنده     │  │ حسابدار         │  │ طراح UI         │                          │
│  │ شرکت نمونه      │  │ بانک نمونه      │  │ استارتاپ نمونه  │                          │
│  │ [logo] تهران    │  │ [logo] اصفهان   │  │ [logo] دورکاری  │                          │
│  │ ─────────────── │  │ ─────────────── │  │ ─────────────── │                          │
│  │ دیروز    [ارسال]│  │ ۳ روز پیش [ارسال]│ │ دیروز    [ارسال]│  ← green CTA v2          │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                          │
│                                                                                          │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ █████████████████████ EMPLOYER BAND — primary blue full bleed ███████████████████████████ │
│  [illustration]   کارفرما هستید؟ آگهی استخدام خود را ثبت کنید.   [ ثبت آگهی → ]         │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│  چگونه کار می‌کند؟                    راهنمای کامل →                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                                               │
│  │ ۱ جستجو  │  │ ۲ پروفایل│  │ ۳ درخواست│   ← horizontal 3-col, compact                   │
│  └──────────┘  └──────────┘  └──────────┘                                               │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ FAQ TEASER — slate-900 ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│  سوالات متداول                              مشاهده همه →                                │
│  ┌─ ۱  آیا جابینو رایگان است؟ ───────────────────────────────────────────── ▼ ─┐        │
│  ┌─ ۲  چگونه درخواست می‌دهم؟ ───────────────────────────────────────────────── ▼ ─┐    │
│  ┌─ ۳  کارفرما چطور آگهی ثبت کند؟ ───────────────────────────────────────────── ▼ ─┐    │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│  Footer (4-col) — tagline: «جابینو — دستیار شغلی شما» (NOT نسخه اولیه)                   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### Above-the-fold priority (desktop)

| Zone | Height budget | Must show |
|------|---------------|-----------|
| AppShell header | ~64px | Logo, jobs link, auth |
| Scale headline | ~48px | Count + cities |
| Search question | ~32px | H2 |
| Search bar | ~88px | 4-column form |
| Employer link | ~24px | Secondary path |
| **Total hero** | **~256px** | Fits in 800px viewport with room for 1 row of cards |

---

## 3. Mobile wireframe (<640px, RTL)

```
┌─────────────────────────────┐
│ جابینو              ☰      │
├─────────────────────────────┤
│                             │
│   ۱٬۲۴۰ آگهی استخدام       │
│   در ۳۶۰ شهر                │
│   (centered, text-2xl)      │
│                             │
│   دنبال چه شغلی می‌گردید؟   │
│                             │
│ ┌─────────────────────────┐ │
│ │ عنوان شغل یا شرکت 🔍   │ │
│ │ [___________________]   │ │
│ │ شهر 📍                  │ │
│ │ [___________________]   │ │
│ │ مهارت ▼                 │ │
│ │ [همه مهارت‌ها      ▼]   │ │
│ │ ┌─────────────────────┐ │ │
│ │ │  جستجو در مشاغل     │ │ │
│ │ └─────────────────────┘ │ │
│ └─────────────────────────┘ │
│                             │
│ کارفرما؟ ثبت آگهی →        │
│                             │
├─────────────────────────────┤
│ تازه‌ترین برای شما ✦        │
│ ┌─────────────────────────┐ │
│ │ ♡  توسعه‌دهنده Frontend │ │
│ │    شرکت · تهران         │ │
│ │    دیروز    [ارسال رزومه]│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ (card 2…)               │ │
│ └─────────────────────────┘ │
│                             │
│ ███ Employer band ███       │
│ کارفرما هستید؟              │
│ [ ثبت آگهی ]                │
│                             │
│ FAQ dark (accordion)        │
└─────────────────────────────┘
```

**Mobile rules:**
- Search fields **stack vertically** (not 4-col grid)
- Submit button **full width** below fields
- Featured jobs: **single column** scroll
- Employer band: illustration hidden below `sm`

---

## 4. Search hero — component anatomy

```
LandingSearchHero (client)
├── HeroBackdrop          optional dot pattern, aria-hidden
├── HeroScaleHeadline     dynamic count from API
├── HeroSearchQuestion    static h2
├── LandingSearchForm     extends JobFiltersBar hero OR wrapper
│   ├── field: q
│   ├── field: location  
│   ├── field: skill_id (select)
│   └── submit → router.push(/jobs?...)
└── HeroEmployerLink      text link row
```

### Field labels (JobVision mapping)

| JobVision | Jobino field | Icon |
|-----------|--------------|------|
| عنوان شغل یا شرکت | `q` | Search |
| شهر | `location` | MapPin |
| گروه شغلی | `skill_id` | Briefcase |
| جستجو | submit | — |

---

## 5. Featured job card — v1 vs v2

### v1 (ship with landing redesign)

Keep existing `JobCard` — link to detail only. Update section title copy.

### v2 (JobVision parity — follow-up)

```
┌──────────────────────────────────────┐
│  ♡                          [فوری]  │  ← heart + pink urgency
│                                      │
│  توسعه‌دهنده React        ┌────┐    │
│  شرکت فناوری اطلاعات      │logo│    │
│                           └────┘    │
│  📍 تهران · تمام‌وقت                  │
│  ──────────────────────────────────  │
│  دیروز              [ ارسال رزومه ]  │  ← green button, NOT link card
└──────────────────────────────────────┘
```

**Interaction:** Card body links to detail; green button stops propagation → apply/login flow.

---

## 6. Employer CTA band

```
┌────────────────────────────────────────────────────────────┐
│ bg: primary (#2563eb)                                       │
│                                                            │
│  [doc icon 64px]     کارفرما هستید؟                        │
│                      آگهی استخدام خود را در چند دقیقه      │
│                      ثبت کنید.                             │
│                                                            │
│                      ┌─────────────────┐                   │
│                      │  ثبت آگهی  →   │  white outline btn │
│                      └─────────────────┘                   │
└────────────────────────────────────────────────────────────┘
```

---

## 7. FAQ teaser (dark)

- Background: `slate-900` (`#0f172a`)
- Text: white / `slate-300` for answers
- Accordion rows: `slate-800` with 1px `slate-700` border
- Numbered circles: `primary` fill, white text (JobVision pattern)
- Max 3 items from `fa.footer.faqItems`
- CTA: `مشاهده همه سوالات` → `/faq`

---

## 8. Typography & spacing

| Element | Size | Weight | Color token |
|---------|------|--------|-------------|
| Scale headline | `text-3xl md:text-4xl` | bold | numbers: `primary`, rest: `foreground` |
| Search question | `text-xl md:text-2xl` | semibold | `foreground` |
| Section titles | `text-xl md:text-2xl` | bold | `primary` |
| Card title | `text-base` | semibold | `primary` |
| Meta / location | `text-sm` | normal | `muted-foreground` |
| Employer link | `text-sm` | medium | `primary` |

**Section gaps:** `gap-10` between major sections (match current `page.tsx` rhythm).

**Hero padding:** `py-12 md:py-16` — more vertical air than current `page-hero`.

---

## 9. Color roles (JobVision benchmark applied)

| Role | Token | Usage |
|------|-------|-------|
| Brand | `--primary` | Numbers, nav, search button |
| Go / Apply | `--success` | Apply buttons (v2 cards) |
| Urgent | new `--urgent` or `rose-500` | فوری badge (v2) |
| Premium neutral | `--muted` / `#f5f7fa` | Hero background |
| Trust anchor | `slate-900` | FAQ band |

**Landing background change:** Reduce body blue radial gradient dominance on `/` only — hero uses flat neutral; keeps premium calm.

---

## 10. Motion & states

| Moment | Animation | Duration |
|--------|-----------|----------|
| Page load | Hero fade-up stagger (headline → question → form) | 300ms, 100ms delay steps |
| Search submit | Button loading spinner | until navigation |
| Card hover | `shadow-lg` + `translate-y-[-2px]` | 200ms |
| Save heart (v2) | scale 1→1.2→1 + fill | 250ms |

**Empty states:**
- API count = 0: headline uses fallback copy (no fake "0 آگهی")
- Featured empty: existing `EmptyState` with hopeful copy

---

## 11. Current → Proposed diff

| Area | Current | Proposed |
|------|---------|----------|
| Hero | 3 register/browse buttons + marketing subtitle | Scale + search bar |
| Stats | Abstract "رایگان/سریع" strip | Merged into scale headline |
| Audience | Two large cards mid-page | Employer band only |
| Featured title | "جدیدترین فرصت‌های شغلی" | "…برای شما ✦" |
| Footer tagline | "نسخه اولیه جابینو" | "دستیار شغلی شما" |
| Page bg | Blue gradient wash | Neutral hero zone |

---

## 12. Acceptance (UX sign-off)

- [ ] Desktop: search bar visible without scroll at 1280×800
- [ ] Mobile: stacked search, full-width submit
- [ ] RTL: icons on correct side of inputs
- [ ] Emotional read: hopeful (scale), premium (spacing), energetic (search CTA)
- [ ] JobVision benchmark: search-first ✓, card grid ✓, employer band ✓, dark FAQ ✓

---

## 13. Next step

**Build** (`bmad-quick-dev`) — implement per [`landing-search-first-spec.md`](./landing-search-first-spec.md) using these wireframes.

**Open question for parsa:** Featured cards **v1** (link-only, ship fast) or **v2** (green apply + heart, more JobVision) in the same sprint?
