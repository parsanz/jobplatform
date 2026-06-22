"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Users } from "lucide-react"
import { useState } from "react"

import { ApplicantRow, StatusFilterTabs } from "@/components/employer/applicant-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeJobApplicationsQuery } from "@/lib/api/hooks/me/job-applications"
import { useMeJobQuery } from "@/lib/api/hooks/me/job"
import { fa } from "@/lib/i18n/fa"

export default function JobApplicantsPage() {
  const params = useParams<{ id: string }>()
  const jobId = params.id
  const [statusFilter, setStatusFilter] = useState("")

  const statusFilters = statusFilter ? { status: statusFilter } : undefined
  const {
    data: job,
    isLoading: isJobLoading,
    isError: isJobError,
    refetch: refetchJob,
  } = useMeJobQuery(jobId)
  const {
    data: applications = [],
    isLoading: isApplicationsLoading,
    isError: isApplicationsError,
    refetch: refetchApplications,
  } = useMeJobApplicationsQuery(jobId, statusFilters)

  const isLoading = isJobLoading || isApplicationsLoading
  const isError = isJobError || isApplicationsError
  const jobTitle = job?.title ?? ""

  const handleRetry = () => {
    void refetchJob()
    void refetchApplications()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHero
          badge={fa.employerApplicants.perJobBadge}
          description={fa.employerApplicants.perJobDescription}
          title={jobTitle ? fa.employerApplicants.perJobTitle(jobTitle) : fa.employerApplicants.title}
        />
        <Button asChild size="sm" variant="outline">
          <Link href="/employer/jobs">{fa.employerApplicants.backToJobs}</Link>
        </Button>
      </div>

      <StatusFilterTabs value={statusFilter} onChange={setStatusFilter} />

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.employerApplicants.loading}
        </section>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.employerApplicants.perJobLoadFailed}
          onRetry={handleRetry}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError && applications.length === 0 ? (
        <EmptyState
          description={fa.employerApplicants.emptyDescription}
          Icon={Users}
          title={fa.employerApplicants.emptyTitle}
        />
      ) : null}

      {!isLoading && !isError && applications.length > 0 ? (
        <section className="flex flex-col gap-3">
          {applications.map((applicant) => (
            <ApplicantRow key={applicant.id} applicant={applicant} />
          ))}
        </section>
      ) : null}
    </div>
  )
}
