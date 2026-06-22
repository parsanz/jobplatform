import { formatEmploymentType, formatPublishedDate } from "@/lib/jobs/format"
import type { PublicJobDetail } from "@/lib/validations/public-jobs"

type JobDetailHeaderProps = {
  job: PublicJobDetail
}

export function JobDetailHeader({ job }: JobDetailHeaderProps) {
  const employmentLabel = formatEmploymentType(job.employment_type)
  const publishedLabel = formatPublishedDate(job.published_at)
  const metadata = [job.company.name, job.location, employmentLabel, publishedLabel].filter(
    Boolean
  )

  return (
    <header className="space-y-3">
      <h1 className="text-2xl font-bold text-primary sm:text-3xl">{job.title}</h1>
      <p className="text-sm leading-6 text-muted-foreground">{metadata.join(" · ")}</p>
    </header>
  )
}
