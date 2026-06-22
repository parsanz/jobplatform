"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Users } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { ApplicantRow, StatusFilterTabs } from "@/components/employer/applicant-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { EmployerJobSummary } from "@/lib/validations/employer-jobs"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export default function JobApplicantsPage() {
  const params = useParams<{ id: string }>()
  const jobId = params.id
  const [job, setJob] = useState<EmployerJobSummary | null>(null)
  const [applications, setApplications] = useState<EmployerApplicationSummary[]>([])
  const [statusFilter, setStatusFilter] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const paramsQuery = new URLSearchParams()
      if (statusFilter) {
        paramsQuery.set("status", statusFilter)
      }
      const query = paramsQuery.toString()
      const [jobResponse, applicationsResponse] = await Promise.all([
        apiClient.get<EmployerJobSummary>(`/me/jobs/${jobId}/`),
        apiClient.get<EmployerApplicationSummary[]>(
          query ? `/me/jobs/${jobId}/applications/?${query}` : `/me/jobs/${jobId}/applications/`
        ),
      ])
      setJob(jobResponse.data)
      setApplications(applicationsResponse.data)
    } catch {
      setLoadError(fa.employerApplicants.perJobLoadFailed)
    } finally {
      setIsLoading(false)
    }
  }, [jobId, statusFilter])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleStatusUpdated = (updated: EmployerApplicationSummary) => {
    setApplications((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    )
  }

  const jobTitle = job?.title ?? ""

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

      {!isLoading && loadError ? (
        <ErrorState
          description={loadError}
          onRetry={() => void loadData()}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !loadError && applications.length === 0 ? (
        <EmptyState
          description={fa.employerApplicants.emptyDescription}
          Icon={Users}
          title={fa.employerApplicants.emptyTitle}
        />
      ) : null}

      {!isLoading && !loadError && applications.length > 0 ? (
        <section className="flex flex-col gap-3">
          {applications.map((applicant) => (
            <ApplicantRow
              key={applicant.id}
              applicant={applicant}
              onStatusUpdated={handleStatusUpdated}
            />
          ))}
        </section>
      ) : null}
    </div>
  )
}
