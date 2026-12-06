import { faDigits } from "@/lib/format/fa"
import { employmentTypes, type EmploymentType } from "@/lib/validations/job-create"

import type { ExperienceLevel, JobFilters, JobListing, JobSort, PostedWithin } from "./types"

export const EMPTY_FILTERS: JobFilters = {
  q: "",
  city: "",
  types: [],
  remote: false,
  salaryMin: 0,
  salaryOnly: false,
  experience: null,
  posted: "any",
  sort: "relevant",
}

export const CITIES = ["تهران", "اصفهان", "شیراز", "مشهد", "تبریز", "کرج", "رشت", "اهواز"]

export const TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: "تمام‌وقت",
  part_time: "پاره‌وقت",
  contract: "پروژه‌ای",
  internship: "کارآموزی",
}

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  none: "بدون سابقه",
  junior: "۱ تا ۳ سال",
  mid: "۳ تا ۶ سال",
  senior: "بیش از ۶ سال",
}

export const POSTED_LABELS: Record<PostedWithin, string> = {
  any: "همه",
  "1": "۲۴ ساعت",
  "3": "۳ روز",
  "7": "یک هفته",
  "30": "یک ماه",
}

export const SORT_LABELS: Record<JobSort, string> = {
  relevant: "مرتبط‌ترین",
  newest: "جدیدترین",
  salary: "بیشترین حقوق",
}

export const SALARY_STEPS = [0, 10, 15, 20, 30, 45, 60]

export function salaryText(salary: JobListing["salary"]) {
  if (!salary) return null
  return salary.min === salary.max
    ? `${faDigits(salary.min)} میلیون`
    : `${faDigits(salary.min)} تا ${faDigits(salary.max)} میلیون`
}

/* ───────────── URL ⇄ filters (so searches are shareable and survive back/forward) ───────────── */

export function filtersFromParams(params: URLSearchParams): JobFilters {
  const types = (params.get("type") ?? "")
    .split(",")
    .filter((value): value is EmploymentType => (employmentTypes as readonly string[]).includes(value))
  const experience = params.get("exp")
  const posted = params.get("posted")
  const sort = params.get("sort")
  return {
    q: params.get("q") ?? "",
    city: params.get("location") ?? "",
    types,
    remote: params.get("remote") === "1",
    salaryMin: Number(params.get("salary") ?? 0) || 0,
    salaryOnly: params.get("salary_only") === "1",
    experience: experience && experience in EXPERIENCE_LABELS ? (experience as ExperienceLevel) : null,
    posted: posted && posted in POSTED_LABELS ? (posted as PostedWithin) : "any",
    sort: sort && sort in SORT_LABELS ? (sort as JobSort) : "relevant",
  }
}

export function paramsFromFilters(filters: JobFilters, extra: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set("q", filters.q.trim())
  if (filters.city) params.set("location", filters.city)
  if (filters.types.length) params.set("type", filters.types.join(","))
  if (filters.remote) params.set("remote", "1")
  if (filters.salaryMin) params.set("salary", String(filters.salaryMin))
  if (filters.salaryOnly) params.set("salary_only", "1")
  if (filters.experience) params.set("exp", filters.experience)
  if (filters.posted !== "any") params.set("posted", filters.posted)
  if (filters.sort !== "relevant") params.set("sort", filters.sort)
  for (const [key, value] of Object.entries(extra)) if (value) params.set(key, value)
  return params
}

/* ───────────── matching ───────────── */

const normalize = (value: string) =>
  value
    .replace(/[‌\s]+/g, " ")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim()
    .toLowerCase()

export function isRemote(job: JobListing) {
  return Boolean(job.remote) || /دورکاری|remote/i.test(job.location)
}

export function matchesFilters(job: JobListing, filters: JobFilters, now = Date.now()) {
  if (filters.q.trim()) {
    const needle = normalize(filters.q)
    if (!normalize(`${job.title} ${job.company}`).includes(needle)) return false
  }
  if (filters.city && !job.location.includes(filters.city) && !(isRemote(job) && filters.remote)) return false
  if (filters.types.length && !filters.types.includes(job.employmentType as EmploymentType)) return false
  if (filters.remote && !isRemote(job)) return false
  if (filters.salaryOnly && !job.salary) return false
  if (filters.salaryMin && job.salary && job.salary.max < filters.salaryMin) return false
  if (filters.experience && job.experience && job.experience !== filters.experience) return false
  if (filters.posted !== "any") {
    if (!job.publishedAt) return false
    const ageDays = (now - new Date(job.publishedAt).getTime()) / 86_400_000
    if (ageDays > Number(filters.posted)) return false
  }
  return true
}

export function sortListings(jobs: JobListing[], sort: JobSort) {
  if (sort === "relevant") {
    // matched + urgent first, then fresh
    return [...jobs].sort((a, b) => (b.match ?? 0) - (a.match ?? 0) || Number(b.urgent ?? 0) - Number(a.urgent ?? 0))
  }
  if (sort === "salary") {
    return [...jobs].sort((a, b) => (b.salary?.max ?? -1) - (a.salary?.max ?? -1))
  }
  const time = (job: JobListing) => (job.publishedAt ? new Date(job.publishedAt).getTime() : 0)
  return [...jobs].sort((a, b) => time(b) - time(a))
}

/** Number of filters the user changed (search text and sort don't count). */
export function activeFilterCount(filters: JobFilters) {
  return (
    (filters.city ? 1 : 0) +
    filters.types.length +
    (filters.remote ? 1 : 0) +
    (filters.salaryMin || filters.salaryOnly ? 1 : 0) +
    (filters.experience ? 1 : 0) +
    (filters.posted !== "any" ? 1 : 0)
  )
}

/** Each active filter as a removable token — used by the empty state to suggest the cheapest way out. */
export function filterTokens(filters: JobFilters): { key: string; label: string; without: JobFilters }[] {
  const tokens: { key: string; label: string; without: JobFilters }[] = []
  if (filters.q.trim())
    tokens.push({
      key: "q",
      label: `«${filters.q.trim()}»`,
      without: { ...filters, q: "" },
    })
  if (filters.city)
    tokens.push({
      key: "city",
      label: filters.city,
      without: { ...filters, city: "" },
    })
  for (const type of filters.types)
    tokens.push({
      key: `type-${type}`,
      label: TYPE_LABELS[type],
      without: { ...filters, types: filters.types.filter((t) => t !== type) },
    })
  if (filters.remote)
    tokens.push({
      key: "remote",
      label: "دورکاری",
      without: { ...filters, remote: false },
    })
  if (filters.salaryMin || filters.salaryOnly)
    tokens.push({
      key: "salary",
      label: filters.salaryMin ? `حقوق از ${faDigits(filters.salaryMin)} میلیون` : "فقط با حقوق مشخص",
      without: { ...filters, salaryMin: 0, salaryOnly: false },
    })
  if (filters.experience)
    tokens.push({
      key: "exp",
      label: EXPERIENCE_LABELS[filters.experience],
      without: { ...filters, experience: null },
    })
  if (filters.posted !== "any")
    tokens.push({
      key: "posted",
      label: `${POSTED_LABELS[filters.posted]} اخیر`,
      without: { ...filters, posted: "any" },
    })
  return tokens
}

/** A short human summary of the search, e.g. "طراح · تهران · دورکاری". */
export function searchSummary(filters: JobFilters) {
  const parts = [
    filters.q.trim(),
    filters.city,
    ...filters.types.map((type) => TYPE_LABELS[type]),
    filters.remote ? "دورکاری" : "",
  ]
  return parts.filter(Boolean).join(" · ") || "همه‌ی آگهی‌ها"
}
