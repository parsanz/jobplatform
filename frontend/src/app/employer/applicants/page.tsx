"use client"

import { Users } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  ApplicantRow,
  JobFilterSelect,
  StatusFilterTabs,
} from "@/components/employer/applicant-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { EmployerJobSummary } from "@/lib/validations/employer-jobs"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export default function EmployerApplicantsPage() {
  const [applications, setApplications] = useState<EmployerApplicationSummary[]>([])
  const [jobs, setJobs] = useState<EmployerJobSummary[]>([])
  const [jobFilter, setJobFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const params = new URLSearchParams()
      if (jobFilter) {
        params.set("job_id", jobFilter)
      }
      if (statusFilter) {
        params.set("status", statusFilter)
      }
      const query = params.toString()
      const response = await apiClient.get<EmployerApplicationSummary[]>(
        query ? `/me/applications/?${query}` : "/me/applications/"
      )
      setApplications(response.data)
    } catch {
      setLoadError(fa.employerApplicants.loadFailed)
    } finally {
      setIsLoading(false)
    }
  }, [jobFilter, statusFilter])

  useEffect(() => {
    let isMounted = true

    async function loadJobs() {
      try {
        const response = await apiClient.get<EmployerJobSummary[]>("/me/jobs/")
        if (isMounted) {
          setJobs(response.data)
        }
      } catch {
        // Jobs filter is optional; inbox still works without it.
      }
    }

    void loadJobs()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  const handleStatusUpdated = (updated: EmployerApplicationSummary) => {
    setApplications((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    )
  }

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

      {!isLoading && loadError ? (
        <ErrorState
          description={loadError}
          onRetry={() => void loadApplications()}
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
              showJobTitle
              onStatusUpdated={handleStatusUpdated}
            />
          ))}
        </section>
      ) : null}
    </div>
  )
}
