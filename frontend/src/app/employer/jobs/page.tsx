"use client"

import { Briefcase } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { JobRow } from "@/components/employer/job-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { EmployerJobSummary } from "@/lib/validations/employer-jobs"

export default function EmployerJobsPage() {
  const router = useRouter()
  const [jobs, setJobs] = useState<EmployerJobSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadJobs() {
      setLoadError(null)
      setIsLoading(true)

      try {
        const response = await apiClient.get<EmployerJobSummary[]>("/me/jobs/")
        if (isMounted) {
          setJobs(response.data)
        }
      } catch {
        if (isMounted) {
          setLoadError(fa.employerJobs.loadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadJobs()

    return () => {
      isMounted = false
    }
  }, [])

  const hasJobs = jobs.length > 0

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerJobs.badge}
        description={fa.employerJobs.description}
        title={fa.employerJobs.title}
      />

      {hasJobs ? (
        <div className="flex justify-end">
          <Button asChild>
            <Link href="/employer/jobs/new" >
            <span className="text-primary-foreground text-xs">{fa.employerJobs.postNewJob}</span>
            </Link>
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.employerJobs.loading}
        </section>
      ) : null}

      {!isLoading && loadError ? (
        <ErrorState
          description={loadError}
          onRetry={() => window.location.reload()}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !loadError && !hasJobs ? (
        <EmptyState
          ctaLabel={fa.employerJobs.emptyCta}
          description={fa.employerJobs.emptyDescription}
          Icon={Briefcase}
          onCtaClick={() => router.push("/employer/jobs/new")}
          title={fa.employerJobs.emptyTitle}
        />
      ) : null}

      {!isLoading && !loadError && hasJobs ? (
        <section className="flex flex-col gap-3">
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </section>
      ) : null}
    </div>
  )
}
