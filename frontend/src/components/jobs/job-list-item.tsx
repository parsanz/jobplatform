import { Building2 } from "lucide-react"

import { formatEmploymentType, formatRelativePublishedDate } from "@/lib/jobs/format"
import { cn } from "@/lib/utils"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

type JobListItemProps = {
  job: PublicJobCard
  isSelected: boolean
  onSelect: () => void
}

function companyInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return "?"
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2)
  }
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`
}

export function JobListItem({ job, isSelected, onSelect }: JobListItemProps) {
  const employmentLabel = formatEmploymentType(job.employment_type)
  const publishedLabel = formatRelativePublishedDate(job.published_at)

  return (
    <button
      className={cn(
        "flex w-full gap-3 border-b border-border px-4 py-4 text-start transition-colors hover:bg-highlight/30",
        isSelected && "border-e-4 border-e-primary bg-highlight/40"
      )}
      type="button"
      onClick={onSelect}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h2 className="truncate text-sm font-semibold text-primary">{job.title}</h2>
        <p className="truncate text-xs text-muted-foreground">{job.company_name}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {job.location ? <span>{job.location}</span> : null}
          {publishedLabel ? <span>{publishedLabel}</span> : null}
        </div>
        {employmentLabel ? (
          <span className="w-fit rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
            {employmentLabel}
          </span>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-sm font-bold text-primary"
      >
        {companyInitials(job.company_name) || <Building2 className="size-5" />}
      </div>
    </button>
  )
}
