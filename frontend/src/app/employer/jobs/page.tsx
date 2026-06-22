"use client"

import { Briefcase } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { JobRow } from "@/components/employer/job-row"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeJobsQuery } from "@/lib/api/hooks/me/jobs"
import { fa } from "@/lib/i18n/fa"

export default function EmployerJobsPage() {
  const router = useRouter()
  const { data: jobs = [], isLoading, isError, refetch } = useMeJobsQuery()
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
