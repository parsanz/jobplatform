"use client"

import Link from "next/link"
import { useState } from "react"
import { AlertCircle, ArrowLeft, Building2, MapPin } from "lucide-react"

import { ApplyBar } from "@/components/jobs/apply-bar"
import { AiMatchPanel } from "@/components/jobs/ai-match-panel"
import { JobDetailSkeleton } from "@/components/jobs/job-skeleton"
import { JobSkillsBadges } from "@/components/jobs/job-skills-badges"
import { SaveJobButton } from "@/components/jobs/save-job-button"
import { ErrorState } from "@/components/shared/error-state"
import { useJobDetail } from "@/lib/api/hooks/jobs/detail"
import { isRecentlyPublished, isUrgentPublished } from "@/lib/jobs/badges"
import { formatEmploymentType, formatRelativePublishedDate } from "@/lib/jobs/format"
import { publicJobDetailToCard } from "@/lib/jobs/mappers"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"

type JobDetailPanelProps = {
  jobId: string | null
  onBack?: () => void
}

type DetailTab = "job" | "company"

export function JobDetailPanel({ jobId, onBack }: JobDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("job")
  const { data: job, isLoading, isError, refetch } = useJobDetail(jobId ?? "", {
    enabled: Boolean(jobId),
  })

  if (!jobId) {
    return (
      <section className="flex h-full min-h-[420px] flex-col items-center justify-center bg-card p-8 text-center">
        <Building2 aria-hidden="true" className="mb-4 size-12 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">{fa.jobs.selectJobHint}</p>
      </section>
    )
  }

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto bg-card p-6">
        <JobDetailSkeleton />
      </div>
    )
  }

  if (isError || !job) {
    return (
      <div className="flex h-full items-center justify-center bg-card p-6">
        <ErrorState
          description={fa.jobs.detailLoadFailed}
          onRetry={() => void refetch()}
          title={fa.states.errorTitle}
        />
      </div>
    )
  }

  const isClosed = job.status === "closed"
  const employmentLabel = formatEmploymentType(job.employment_type)
  const publishedLabel = formatRelativePublishedDate(job.published_at)
  const isUrgent = isUrgentPublished(job.published_at)
  const isNew = !isUrgent && isRecentlyPublished(job.published_at)
  const jobCard = publicJobDetailToCard(job)

  return (
    <article className="flex h-full min-h-0 flex-col bg-card">
      <div className="border-b border-border p-5">
        {onBack ? (
          <button
            className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-accent lg:hidden"
            onClick={onBack}
            type="button"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {fa.jobs.backToBrowse}
          </button>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-primary sm:text-2xl">{job.title}</h1>
              {isUrgent ? (
                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                  {fa.jobs.urgentBadge}
                </span>
              ) : null}
              {isNew ? (
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                  {fa.jobs.newBadge}
                </span>
              ) : null}
            </div>
            <Link
              className="text-sm font-medium text-foreground transition-colors hover:text-primary"
              href={`/companies/${job.company.id}`}
            >
              {job.company.name}
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {job.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  {job.location}
                </span>
              ) : null}
              {publishedLabel ? <span>{publishedLabel}</span> : null}
            </div>
          </div>

          <SaveJobButton className="w-fit shrink-0" job={jobCard} />
        </div>

        <div className="mt-4 flex gap-1 border-b border-border">
          <button
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              activeTab === "job"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
            type="button"
            onClick={() => setActiveTab("job")}
          >
            {fa.jobs.tabAboutJob}
          </button>
          <button
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              activeTab === "company"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
            type="button"
            onClick={() => setActiveTab("company")}
          >
            {fa.jobs.tabAboutCompany}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {isClosed ? (
          <section
            className="mb-5 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p>{fa.jobs.closedAlert}</p>
          </section>
        ) : null}

        {activeTab === "job" ? (
          <div className="flex flex-col gap-6">
            <AiMatchPanel jobId={job.id} />
            <section className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">{fa.jobs.specEmploymentType}</p>
                <p className="mt-1 text-sm font-medium">{employmentLabel ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{fa.jobs.specLocation}</p>
                <p className="mt-1 text-sm font-medium">{job.location || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{fa.jobs.specPublished}</p>
                <p className="mt-1 text-sm font-medium">{publishedLabel ?? "—"}</p>
              </div>
            </section>

            {job.skills.length > 0 ? (
              <section>
                <h2 className="mb-3 text-sm font-semibold text-primary">
                  {fa.jobs.requirementsTitle}
                </h2>
                <JobSkillsBadges skills={job.skills} />
              </section>
            ) : null}

            <section>
              <h2 className="mb-3 text-sm font-semibold text-primary">{fa.jobs.descriptionTitle}</h2>
              <div className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                {job.description_md}
              </div>
            </section>
          </div>
        ) : (
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-14 items-center justify-center rounded-xl border border-border bg-highlight text-lg font-bold text-primary">
                {job.company.name.slice(0, 2)}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-primary">{job.company.name}</h2>
                {job.company.location ? (
                  <p className="text-sm text-muted-foreground">{job.company.location}</p>
                ) : null}
              </div>
            </div>
            {job.company.website ? (
              <p className="text-sm">
                <span className="text-muted-foreground">{fa.employerCompany.website}: </span>
                <a
                  className="text-primary hover:underline"
                  dir="ltr"
                  href={job.company.website}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {job.company.website}
                </a>
              </p>
            ) : null}
            {job.company.description ? (
              <p className="text-sm leading-7 text-muted-foreground">{job.company.description}</p>
            ) : (
              <p className="text-sm text-muted-foreground">—</p>
            )}
            <Link
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-accent"
              href={`/companies/${job.company.id}`}
            >
              {fa.jobs.viewCompanyProfile}
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </section>
        )}
      </div>

      {!isClosed ? (
        <div className="mt-auto shrink-0 border-t border-border">
          <ApplyBar jobId={job.id} jobTitle={job.title} placement="footer" />
        </div>
      ) : null}
    </article>
  )
}
