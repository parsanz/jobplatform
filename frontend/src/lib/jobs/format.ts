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
