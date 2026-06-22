import type { ApplicationStatus } from "@/lib/validations/applications"

export type EmployerApplicantSkill = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

export type EmployerApplicationSummary = {
  id: string
  status: ApplicationStatus
  applied_at: string
  updated_at: string
  job: {
    id: string
    title: string
  }
  seeker: {
    full_name: string
    headline: string
    skills: EmployerApplicantSkill[]
  }
}

export type ApplicationStatusUpdatePayload = {
  status: ApplicationStatus
}
