"use client"

import Link from "next/link"
import { Building2, MapPin } from "lucide-react"

import { ApplyBar } from "@/components/jobs/apply-bar"
import { SaveJobButton } from "@/components/jobs/save-job-button"
import { Card, CardContent } from "@/components/ui/card"
import { isUrgentPublished } from "@/lib/jobs/badges"
import { getCompanyInitials } from "@/lib/jobs/company-avatar"
import { formatEmploymentType, formatRelativePublishedDate } from "@/lib/jobs/format"
import { fa } from "@/lib/i18n/fa"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

type FeaturedJobCardProps = {
  job: PublicJobCard
}

export function FeaturedJobCard({ job }: FeaturedJobCardProps) {
  const employmentLabel = formatEmploymentType(job.employment_type)
  const publishedLabel = formatRelativePublishedDate(job.published_at)
  const isUrgent = isUrgentPublished(job.published_at)
  const initials = getCompanyInitials(job.company_name)

  return (
    <Card className="flex h-full flex-col border-primary/10 shadow-sm transition-shadow hover:shadow-lg hover:shadow-primary/10">
      <CardContent className="flex h-full flex-col gap-0 p-0">
        <div className="flex items-start justify-between gap-2 px-4 pt-4">
          <SaveJobButton
            className="size-9 rounded-full"
            icon="heart"
            job={job}
            variant="icon"
          />
          {isUrgent ? (
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
              {fa.jobs.urgentBadge}
            </span>
          ) : (
            <span aria-hidden="true" className="size-9 shrink-0" />
          )}
        </div>

        <Link
          className="group flex flex-1 gap-3 px-4 pb-4 pt-1"
          href={`/jobs?job=${job.id}`}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-base font-semibold text-primary group-hover:text-accent">
              {job.title}
            </h2>
            <p className="text-sm text-muted-foreground">{job.company_name}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {job.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                  {job.location}
                </span>
              ) : null}
              {employmentLabel ? (
                <span className="rounded-full bg-highlight px-2 py-0.5 text-primary">
                  {employmentLabel}
                </span>
              ) : null}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-sm font-bold text-primary"
          >
            {initials === "?" ? <Building2 className="size-5" /> : initials}
          </div>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">{publishedLabel ?? "—"}</span>
          <div className="min-w-[8.5rem] shrink-0" onClick={(event) => event.stopPropagation()}>
            <ApplyBar embedded jobId={job.id} jobTitle={job.title} submitLabel={fa.jobs.quickApply} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
