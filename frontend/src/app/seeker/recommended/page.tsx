"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Sparkles } from "lucide-react"

import { JobCard } from "@/components/jobs/job-card"
import { JobCardSkeleton } from "@/components/jobs/job-skeleton"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { useMeProfileQuery } from "@/lib/api/hooks/me/profile"
import { rankJobsBySkills } from "@/lib/jobs/sort"
import { fa } from "@/lib/i18n/fa"

const RECOMMENDED_FETCH_SIZE = 100

export default function RecommendedJobsPage() {
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
    refetch: refetchProfile,
  } = useMeProfileQuery()
  const {
    data: jobsData,
    isLoading: jobsLoading,
    isError: jobsError,
    refetch: refetchJobs,
  } = useJobsList({ page: 1, page_size: RECOMMENDED_FETCH_SIZE })

  const isLoading = profileLoading || jobsLoading
  const isError = profileError || jobsError

  const recommendedJobs = useMemo(() => {
    const skillIds = new Set(profile?.skills.map((skill) => skill.id) ?? [])
    const jobs = jobsData?.results ?? []
    return rankJobsBySkills(jobs, skillIds).slice(0, 12)
  }, [jobsData?.results, profile?.skills])

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.recommendedJobs.badge}
        description={fa.recommendedJobs.description}
        title={fa.recommendedJobs.title}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <JobCardSkeleton key={index} />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.recommendedJobs.loadFailed}
          onRetry={() => {
            void refetchProfile()
            void refetchJobs()
          }}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError && recommendedJobs.length === 0 ? (
        <EmptyState
          ctaHref="/seeker/profile"
          ctaLabel={fa.recommendedJobs.emptyCta}
          description={fa.recommendedJobs.emptyDescription}
          Icon={Sparkles}
          title={fa.recommendedJobs.emptyTitle}
        />
      ) : null}

      {!isLoading && !isError && recommendedJobs.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recommendedJobs.map((job) => (
            <article key={job.id} className="flex flex-col gap-2">
              <JobCard job={job} />
              <p className="px-1 text-xs font-medium text-primary">
                {fa.recommendedJobs.matchLabel(job.matchScore)}
              </p>
            </article>
          ))}
        </section>
      ) : null}

      {!isLoading && !isError && recommendedJobs.length > 0 ? (
        <div className="flex justify-center">
          <Button asChild variant="outline">
            <Link href="/jobs">{fa.landing.ctaBrowse}</Link>
          </Button>
        </div>
      ) : null}
    </div>
  )
}
