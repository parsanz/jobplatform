import type { EmploymentType } from "@/lib/validations/job-create"

export type JobSkillSummary = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

export type PublicJobCard = {
  id: string
  title: string
  company_name: string
  location: string
  employment_type: EmploymentType | ""
  published_at: string | null
  skills: JobSkillSummary[]
}

export type CompanySummary = {
  id: string
  name: string
  description: string
  website: string
  location: string
}

export type PublicJobDetail = {
  id: string
  title: string
  description_md: string
  location: string
  employment_type: EmploymentType | ""
  status: "open" | "closed"
  published_at: string | null
  company: CompanySummary
  skills: JobSkillSummary[]
}

export type PaginatedJobsResponse = {
  count: number
  next: string | null
  previous: string | null
  results: PublicJobCard[]
}

export type JobBrowseFilters = {
  q?: string
  location?: string
  skill_id?: string
  company_id?: string
  page?: number
}

export type PublicCompany = CompanySummary & {
  open_jobs_count: number
}
