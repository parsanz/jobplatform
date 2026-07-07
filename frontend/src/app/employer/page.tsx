"use client"

import Link from "next/link"
import { ArrowLeft, ChevronLeft, Users } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { StatCard } from "@/components/dashboard/stat-card"
import { FlatPageHeader } from "@/components/layout/flat-page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeJobsQuery } from "@/lib/api/hooks/me/jobs"
import { fa } from "@/lib/i18n/fa"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

const RECENT_APPLICANTS_LIMIT = 5

export default function EmployerDashboardPage() {
  const {
    data: jobs = [],
    isLoading: jobsLoading,
    isError: jobsError,
    refetch: refetchJobs,
  } = useMeJobsQuery()
  const {
    data: applicants = [],
    isLoading: applicantsLoading,
    isError: applicantsError,
    refetch: refetchApplicants,
  } = useMeApplicationsQuery()

  const isLoading = jobsLoading || applicantsLoading
  const isError = jobsError || applicantsError

  const openJobsCount = jobs.filter((job) => job.status === "open").length
  const closedJobsCount = jobs.filter((job) => job.status === "closed").length
  const employerApplicants = applicants as EmployerApplicationSummary[]
  const newApplicantsCount = employerApplicants.filter(
    (applicant) => applicant.status === "applied"
  ).length
  const recentApplicants = employerApplicants.slice(0, RECENT_APPLICANTS_LIMIT)

  return (
    <div className="flex flex-col gap-6">
      <FlatPageHeader
        badge={fa.employerDashboard.badge}
        description={fa.employerDashboard.description}
        title={fa.employerDashboard.title}
      />

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.employerDashboard.loading}
        </section>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.employerDashboard.loadFailed}
          onRetry={() => {
            void refetchJobs()
            void refetchApplicants()
          }}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={fa.employerDashboard.statOpenJobs} value={openJobsCount} />
            <StatCard label={fa.employerDashboard.statClosedJobs} value={closedJobsCount} />
            <StatCard label={fa.employerDashboard.statTotalApplicants} value={employerApplicants.length} />
            <StatCard label={fa.employerDashboard.statNewApplicants} value={newApplicantsCount} />
          </section>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/employer/jobs/new">
                {fa.employerDashboard.postJobCta}
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/employer/jobs">{fa.employerDashboard.manageJobsCta}</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/employer/applicants">{fa.employerDashboard.viewApplicantsCta}</Link>
            </Button>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-primary">
                {fa.employerDashboard.recentApplicantsTitle}
              </h2>
              {employerApplicants.length > RECENT_APPLICANTS_LIMIT ? (
                <Link
                  className="text-sm font-medium text-primary hover:text-accent"
                  href="/employer/applicants"
                >
                  {fa.employerDashboard.viewAllApplicants}
                </Link>
              ) : null}
            </div>

            {recentApplicants.length === 0 ? (
              <EmptyState
                ctaHref="/employer/jobs/new"
                ctaLabel={fa.employerDashboard.postJobCta}
                description={fa.employerDashboard.noApplicantsDescription}
                Icon={Users}
                title={fa.employerDashboard.noApplicantsTitle}
              />
            ) : (
              <div className="flex flex-col gap-3">
                {recentApplicants.map((applicant) => (
                  <Link
                    key={applicant.id}
                    className="surface-card flex flex-col gap-3 p-5 transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:flex-row sm:items-center sm:justify-between"
                    href={`/employer/jobs/${applicant.job.id}/applicants`}
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-primary">
                        {applicant.seeker.full_name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{applicant.job.title}</p>
                      {applicant.seeker.headline ? (
                        <p className="mt-1 text-xs text-muted-foreground">{applicant.seeker.headline}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <ApplicationStatusBadge status={applicant.status} />
                      <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
