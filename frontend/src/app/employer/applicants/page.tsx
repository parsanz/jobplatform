"use client"

import { Users } from "lucide-react"
import { useMemo, useState } from "react"

import {
  ApplicantRow,
  JobFilterSelect,
  StatusFilterTabs,
} from "@/components/employer/applicant-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeJobsQuery } from "@/lib/api/hooks/me/jobs"
import { fa } from "@/lib/i18n/fa"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export default function EmployerApplicantsPage() {
  const [jobFilter, setJobFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  const filters = useMemo(
    () => ({
      job_id: jobFilter || undefined,
      status: statusFilter || undefined,
    }),
    [jobFilter, statusFilter]
  )

  const {
    data: applications = [],
    isLoading,
    isError,
    refetch,
  } = useMeApplicationsQuery(filters)
  const { data: jobs = [] } = useMeJobsQuery()

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerApplicants.badge}
        description={fa.employerApplicants.description}
        title={fa.employerApplicants.title}
      />

      <div className="flex flex-col gap-4">
        <JobFilterSelect jobs={jobs} value={jobFilter} onChange={setJobFilter} />
        <StatusFilterTabs value={statusFilter} onChange={setStatusFilter} />
      </div>

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.employerApplicants.loading}
        </section>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.employerApplicants.loadFailed}
          onRetry={() => void refetch()}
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
          {(applications as EmployerApplicationSummary[]).map((applicant) => (
            <ApplicantRow key={applicant.id} applicant={applicant} showJobTitle />
          ))}
        </section>
      ) : null}
    </div>
  )
}
