"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Briefcase } from "lucide-react"

import { JobCard } from "@/components/jobs/job-card"
import { JobFiltersBar } from "@/components/jobs/job-filters-bar"
import { JobCardSkeleton } from "@/components/jobs/job-skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Pagination } from "@/components/shared/pagination"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { fa } from "@/lib/i18n/fa"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

const PAGE_SIZE = 20

type JobsBrowseProps = {
  compact?: boolean
}

function parseFilters(searchParams: URLSearchParams): JobBrowseFilters {
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10)

  return {
    q: searchParams.get("q") ?? undefined,
    location: searchParams.get("location") ?? undefined,
    skill_id: searchParams.get("skill_id") ?? undefined,
    company_id: searchParams.get("company_id") ?? undefined,
    page: Number.isNaN(page) || page < 1 ? 1 : page,
  }
}

function buildQueryString(filters: JobBrowseFilters) {
  const params = new URLSearchParams()

  if (filters.q) {
    params.set("q", filters.q)
  }
  if (filters.location) {
    params.set("location", filters.location)
  }
  if (filters.skill_id) {
    params.set("skill_id", filters.skill_id)
  }
  if (filters.company_id) {
    params.set("company_id", filters.company_id)
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page))
  }

  const query = params.toString()
  return query ? `?${query}` : ""
}

export function JobsBrowse({ compact = false }: JobsBrowseProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const listParams = useMemo(
    () => ({
      ...filters,
      page_size: compact ? 6 : PAGE_SIZE,
    }),
    [compact, filters]
  )

  const { data, isLoading, isError, refetch } = useJobsList(listParams)

  const updateFilters = useCallback(
    (nextFilters: JobBrowseFilters) => {
      router.push(`${pathname}${buildQueryString(nextFilters)}`)
    },
    [pathname, router]
  )

  const totalPages = data ? Math.max(1, Math.ceil(data.count / (compact ? 6 : PAGE_SIZE))) : 1
  const results = data?.results ?? []

  return (
    <div className="flex flex-col gap-6">
      {!compact ? <JobFiltersBar filters={filters} onChange={updateFilters} /> : null}

      {isLoading ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: compact ? 3 : 6 }).map((_, index) => (
            <JobCardSkeleton key={index} />
          ))}
        </section>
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
          description={fa.jobs.emptyDescription}
          Icon={Briefcase}
          title={fa.jobs.emptyTitle}
        />
      ) : null}

      {!isLoading && !isError && results.length > 0 ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </section>

          {!compact ? (
            <Pagination
              nextLabel={fa.jobs.nextPage}
              onPageChange={(page) => updateFilters({ ...filters, page })}
              page={filters.page ?? 1}
              pageLabel={fa.jobs.pageLabel}
              previousLabel={fa.jobs.previousPage}
              totalPages={totalPages}
            />
          ) : null}
        </>
      ) : null}
    </div>
  )
}
