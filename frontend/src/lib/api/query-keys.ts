import type { JobBrowseFilters } from "@/lib/validations/public-jobs"
import type { SkillsListParams } from "@/lib/validations/skills"

export type EmployerApplicationsFilters = {
  job_id?: string
  status?: string
}

export type JobApplicationsFilters = {
  status?: string
}

export const queryKeys = {
  jobs: {
    all: ["jobs"] as const,
    list: (filters: JobBrowseFilters & { page_size?: number }) =>
      [...queryKeys.jobs.all, "list", filters] as const,
    detail: (jobId: string) => [...queryKeys.jobs.all, "detail", jobId] as const,
    apply: (jobId: string) => [...queryKeys.jobs.all, "apply", jobId] as const,
  },
  companies: {
    all: ["companies"] as const,
    detail: (companyId: string) => [...queryKeys.companies.all, "detail", companyId] as const,
  },
  skills: {
    all: ["skills"] as const,
    list: (params?: SkillsListParams) => [...queryKeys.skills.all, "list", params ?? {}] as const,
  },
  me: {
    all: ["me"] as const,
    company: () => [...queryKeys.me.all, "company"] as const,
    jobs: () => [...queryKeys.me.all, "jobs"] as const,
    job: (jobId: string) => [...queryKeys.me.all, "jobs", jobId] as const,
    profile: () => [...queryKeys.me.all, "profile"] as const,
    applications: (filters?: EmployerApplicationsFilters) =>
      [...queryKeys.me.all, "applications", filters ?? {}] as const,
    application: (applicationId: string) =>
      [...queryKeys.me.all, "applications", "detail", applicationId] as const,
    jobApplications: (jobId: string, filters?: JobApplicationsFilters) =>
      [...queryKeys.me.all, "jobs", jobId, "applications", filters ?? {}] as const,
    applicationResume: (applicationId: string) =>
      [...queryKeys.me.all, "applications", applicationId, "resume"] as const,
  },
} as const
