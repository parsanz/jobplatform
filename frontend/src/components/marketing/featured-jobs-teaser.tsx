"use client"

import Link from "next/link"
import { ArrowLeft, Briefcase } from "lucide-react"

import { FeaturedJobCard } from "@/components/jobs/featured-job-card"
import { JobCardSkeleton } from "@/components/jobs/job-skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { fa } from "@/lib/i18n/fa"

const TEASER_COUNT = 6

export function FeaturedJobsTeaser() {
  const { data, isLoading, isError, refetch } = useJobsList({ page: 1, page_size: TEASER_COUNT })
  const results = data?.results ?? []

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary md:text-2xl">{fa.landing.featuredTitle}</h2>
          <p className="text-sm text-muted-foreground">{fa.landing.featuredSubtitle}</p>
        </div>
        <Button asChild className="w-fit" variant="outline">
          <Link href="/jobs">
            {fa.landing.featuredCta}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <JobCardSkeleton key={index} />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.jobs.loadFailed}
          onRetry={() => void refetch()}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError && results.length === 0 ? (
        <EmptyState
          ctaHref="/jobs"
          ctaLabel={fa.landing.featuredEmptyCta}
          description={fa.jobs.emptyDescription}
          Icon={Briefcase}
          title={fa.jobs.emptyTitle}
        />
      ) : null}

      {!isLoading && !isError && results.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((job) => (
            <FeaturedJobCard key={job.id} job={job} />
          ))}
        </div>
      ) : null}
    </section>
  )
}
