"use client"

import Link from "next/link"
import { ArrowLeft, Briefcase, Globe, MapPin } from "lucide-react"

import { JobCard } from "@/components/jobs/job-card"
import { JobCardSkeleton } from "@/components/jobs/job-skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useCompanyDetail } from "@/lib/api/hooks/companies/detail"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { fa } from "@/lib/i18n/fa"

type CompanyPublicProfileProps = {
  companyId: string
}

export function CompanyPublicProfile({ companyId }: CompanyPublicProfileProps) {
  const {
    data: company,
    isLoading: companyLoading,
    isError: companyError,
    refetch: refetchCompany,
  } = useCompanyDetail(companyId)

  const {
    data: jobsData,
    isLoading: jobsLoading,
    isError: jobsError,
    refetch: refetchJobs,
  } = useJobsList({ company_id: companyId, page: 1, page_size: 12 })

  if (companyLoading) {
    return (
      <section className="surface-card p-8 text-center text-sm text-muted-foreground">
        {fa.companyPublic.loading}
      </section>
    )
  }

  if (companyError || !company) {
    return (
      <ErrorState
        description={fa.companyPublic.notFound}
        onRetry={() => void refetchCompany()}
        title={fa.states.errorTitle}
      />
    )
  }

  const jobs = jobsData?.results ?? []

  return (
    <div className="flex flex-col gap-8 pb-4">
      <section className="page-hero relative overflow-hidden rounded-2xl px-6 py-8 shadow-md shadow-primary/10 md:px-8">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-card text-xl font-bold text-primary">
            {company.name.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <p className="text-xs font-semibold text-primary">{fa.companyPublic.badge}</p>
            <h1 className="text-2xl font-bold text-primary md:text-3xl">{company.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {company.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-4" />
                  {company.location}
                </span>
              ) : null}
              <span>{fa.companyPublic.openJobsCount(company.open_jobs_count)}</span>
            </div>
            {company.website ? (
              <a
                className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                dir="ltr"
                href={company.website}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Globe aria-hidden="true" className="size-4" />
                {company.website}
              </a>
            ) : null}
            {company.description ? (
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{company.description}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-primary">{fa.companyPublic.openJobsTitle}</h2>
          {jobsData && jobsData.count > jobs.length ? (
            <Link
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-accent"
              href={`/jobs?company_id=${companyId}`}
            >
              {fa.companyPublic.viewAllJobs}
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
        </div>

        {jobsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        {!jobsLoading && jobsError ? (
          <ErrorState
            description={fa.jobs.loadFailed}
            onRetry={() => void refetchJobs()}
            title={fa.states.errorTitle}
          />
        ) : null}

        {!jobsLoading && !jobsError && jobs.length === 0 ? (
          <EmptyState
            description={fa.companyPublic.noJobsDescription}
            Icon={Briefcase}
            title={fa.companyPublic.noJobsTitle}
          />
        ) : null}

        {!jobsLoading && !jobsError && jobs.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}
