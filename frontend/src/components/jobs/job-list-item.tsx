"use client"

import { Building2 } from "lucide-react"

import { SaveJobButton } from "@/components/jobs/save-job-button"
import { isRecentlyPublished, isUrgentPublished } from "@/lib/jobs/badges"
import { getCompanyInitials } from "@/lib/jobs/company-avatar"
import { formatEmploymentType, formatRelativePublishedDate } from "@/lib/jobs/format"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

type JobListItemProps = {
  job: PublicJobCard
  isSelected: boolean
  onSelect: () => void
}

export function JobListItem({ job, isSelected, onSelect }: JobListItemProps) {
  const employmentLabel = formatEmploymentType(job.employment_type)
  const publishedLabel = formatRelativePublishedDate(job.published_at)
  const isUrgent = isUrgentPublished(job.published_at)
  const isNew = !isUrgent && isRecentlyPublished(job.published_at)
  const initials = getCompanyInitials(job.company_name)

  return (
    <button
      className={cn(
        "group flex w-full gap-3 border-b border-border px-4 py-4 text-start transition-colors hover:bg-highlight/30",
        isSelected && "border-e-4 border-e-primary bg-highlight/40"
      )}
      type="button"
      onClick={onSelect}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate text-sm font-semibold text-primary">{job.title}</h2>
          {isUrgent ? (
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
              {fa.jobs.urgentBadge}
            </span>
          ) : null}
          {isNew ? (
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
              {fa.jobs.newBadge}
            </span>
          ) : null}
        </div>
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

      <div className="flex shrink-0 flex-col items-center justify-center gap-2">
        <SaveJobButton
          className="size-8 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100"
          icon="heart"
          job={job}
          variant="icon"
        />
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-lg border border-border bg-card text-sm font-bold text-primary"
        >
          {initials === "?" ? <Building2 className="size-5" /> : initials}
        </div>
      </div>
    </button>
  )
}
