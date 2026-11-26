import { computeProfileStrength } from "@/components/seeker/profile/profile-strength"
import type { ApplicationSummary } from "@/lib/validations/applications"
import type { PublicJobCard } from "@/lib/validations/public-jobs"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

import type { ApplicationsOverview, HomeCategory, HomeCompany, HomeJob, HomeNotification } from "./types"

/** Popular categories; each opens the job search with a matching keyword. */
export const HOME_CATEGORIES: HomeCategory[] = [
  { key: "sales", label: "فروش و بازاریابی", query: "فروش" },
  { key: "it", label: "فناوری اطلاعات", query: "برنامه‌نویس" },
  { key: "driving", label: "رانندگی و حمل‌ونقل", query: "راننده" },
  { key: "services", label: "خدمات و تعمیرات", query: "تعمیر" },
]

/** Calm brand-like hues for company cards, picked deterministically from the name. */
const ACCENTS = ["#4f7cff", "#7b61ff", "#13a8c9", "#2fb380", "#ff8a3d", "#e5598c", "#5b6cff", "#14b8a6"]

export function accentFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return ACCENTS[Math.abs(hash) % ACCENTS.length]
}

/** Companies ranked by how many open jobs they have (the API has no company list endpoint). */
export function companiesFromJobs(jobs: PublicJobCard[], limit = 9): HomeCompany[] {
  const byName = new Map<string, { count: number; cities: Map<string, number> }>()
  for (const job of jobs) {
    const entry = byName.get(job.company_name) ?? { count: 0, cities: new Map() }
    entry.count += 1
    if (job.location) entry.cities.set(job.location, (entry.cities.get(job.location) ?? 0) + 1)
    byName.set(job.company_name, entry)
  }
  return [...byName.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([name, entry]) => ({
      id: name,
      name,
      city: [...entry.cities.entries()].sort((a, b) => b[1] - a[1])[0]?.[0],
      openJobs: entry.count,
      accent: accentFor(name),
      href: `/jobs?q=${encodeURIComponent(name)}`,
    }))
}

export function toHomeJob(card: PublicJobCard, skillIds?: Set<string>): HomeJob {
  const matched = skillIds ? card.skills.filter((skill) => skillIds.has(skill.id)).length : 0
  return {
    id: card.id,
    title: card.title,
    company: card.company_name,
    location: card.location,
    employmentType: card.employment_type,
    publishedAt: card.published_at,
    match: skillIds && card.skills.length ? Math.round((matched / card.skills.length) * 100) : undefined,
    card,
  }
}

export function firstNameOf(fullName: string) {
  return fullName.trim().split(/\s+/)[0] || "دوست من"
}

export function strengthOf(profile: SeekerProfile | undefined) {
  return profile ? computeProfileStrength(profile, {}) : null
}

const STATUS_COPY: Record<ApplicationSummary["status"], { title: string; tone: HomeNotification["tone"] }> = {
  applied: { title: "درخواستت ارسال شد", tone: "gray" },
  under_review: { title: "کارفرما درخواستت رو دید", tone: "blue" },
  accepted: { title: "خبر خوب! درخواستت پذیرفته شد", tone: "green" },
  rejected: { title: "این بار نشد", tone: "red" },
}

export function applicationsOverview(applications: ApplicationSummary[]): ApplicationsOverview {
  const byUpdate = [...applications].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  const highlightSource =
    byUpdate.find((item) => item.status === "accepted") ?? byUpdate.find((item) => item.status === "under_review")
  return {
    sent: applications.length,
    reviewed: applications.filter((item) => item.status !== "applied").length,
    accepted: applications.filter((item) => item.status === "accepted").length,
    highlight: highlightSource
      ? {
          title: highlightSource.status === "accepted" ? "درخواستت پذیرفته شد" : "در حال بررسی توسط کارفرما",
          subtitle: `${highlightSource.job.title} · ${highlightSource.company.name}`,
          company: highlightSource.company.name,
          tone: highlightSource.status === "accepted" ? "green" : "blue",
          href: `/seeker/applications/${highlightSource.id}`,
        }
      : undefined,
  }
}

export function notificationsFrom(applications: ApplicationSummary[]): HomeNotification[] {
  return [...applications]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 12)
    .map((item) => ({
      id: item.id,
      title: STATUS_COPY[item.status].title,
      body: `${item.job.title} · ${item.company.name}`,
      at: item.updated_at,
      tone: STATUS_COPY[item.status].tone,
      href: `/seeker/applications/${item.id}`,
    }))
}
