export type ApplicationStatus = "applied" | "under_review" | "accepted" | "rejected"

export type ApplicationSummary = {
  id: string
  status: ApplicationStatus
  applied_at: string
  updated_at: string
  job: {
    id: string
    title: string
  }
  company: {
    id: string
    name: string
  }
}

export type ApplicationDetail = ApplicationSummary & {
  snapshot: {
    full_name: string
    headline: string
    location: string
    bio: string
    skills: Array<{
      id: string
      name_en: string
      name_fa: string
      slug: string
    }>
    resume: {
      id: string
      original_filename: string
    } | null
  }
}
