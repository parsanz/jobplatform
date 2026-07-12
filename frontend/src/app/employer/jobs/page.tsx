"use client"

import { Briefcase } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { JobRow } from "@/components/employer/job-row"
import { StatCard } from "@/components/dashboard/stat-card"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeJobsQuery } from "@/lib/api/hooks/me/jobs"
import { fa } from "@/lib/i18n/fa"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export default function EmployerJobsPage() {
  const router = useRouter()
  const { data: jobs = [], isLoading, isError, refetch } = useMeJobsQuery()
  const { data: applicants = [] } = useMeApplicationsQuery()
  const hasJobs = jobs.length > 0
  const openJobsCount = jobs.filter((job) => job.status === "open").length
  const closedJobsCount = jobs.filter((job) => job.status === "closed").length
  const totalApplicants = (applicants as EmployerApplicationSummary[]).length

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerJobs.badge}
        description={fa.employerJobs.description}
        title={fa.employerJobs.title}
      />

      {!isLoading && !isError && hasJobs ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard label={fa.employerDashboard.statOpenJobs} value={openJobsCount} />
          <StatCard label={fa.employerDashboard.statClosedJobs} value={closedJobsCount} />
          <StatCard label={fa.employerJobs.statApplicants} value={totalApplicants} />
        </section>
      ) : null}

      {hasJobs ? (
        <div className="flex justify-end">
          <Button asChild>
            <Link href="/employer/jobs/new">
              <span className="text-xs text-primary-foreground">{fa.employerJobs.postNewJob}</span>
            </Link>
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.employerJobs.loading}
        </section>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.employerJobs.loadFailed}
          onRetry={() => void refetch()}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError && !hasJobs ? (
        <EmptyState
          ctaLabel={fa.employerJobs.emptyCta}
          description={fa.employerJobs.emptyDescription}
          Icon={Briefcase}
          onCtaClick={() => router.push("/employer/jobs/new")}
          title={fa.employerJobs.emptyTitle}
        />
      ) : null}

      {!isLoading && !isError && hasJobs ? (
        <section className="flex flex-col gap-3">
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </section>
      ) : null}
    </div>
  )
}
