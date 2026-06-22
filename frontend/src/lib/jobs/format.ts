import { fa } from "@/lib/i18n/fa"
import type { EmploymentType } from "@/lib/validations/job-create"

export function formatEmploymentType(value: EmploymentType | ""): string | null {
  if (!value) {
    return null
  }
  return fa.jobEditor.employmentTypes[value]
}

export function formatPublishedDate(value: string | null): string | null {
  if (!value) {
    return null
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value))
}

export function formatRelativePublishedDate(value: string | null): string | null {
  if (!value) {
    return null
  }

  const publishedAt = new Date(value)
  const now = new Date()
  const diffMs = now.getTime() - publishedAt.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) {
    return fa.jobs.publishedToday
  }
  if (diffDays === 1) {
    return fa.jobs.publishedYesterday
  }
  if (diffDays < 7) {
    return fa.jobs.publishedDaysAgo(diffDays)
  }

  return formatPublishedDate(value)
}
