import type { PublicJobCard, PublicJobDetail } from "@/lib/validations/public-jobs"

export function publicJobDetailToCard(job: PublicJobDetail): PublicJobCard {
  return {
    id: job.id,
    title: job.title,
    company_name: job.company.name,
    location: job.location,
    employment_type: job.employment_type,
    published_at: job.published_at,
    skills: job.skills.slice(0, 3),
  }
}
