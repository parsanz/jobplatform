"use client"

import { useCallback, useEffect, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Briefcase } from "lucide-react"

import { JobDetailPanel } from "@/components/jobs/job-detail-panel"
import { JobFiltersBar } from "@/components/jobs/job-filters-bar"
import { JobListItem } from "@/components/jobs/job-list-item"
import { JobCardSkeleton } from "@/components/jobs/job-skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Pagination } from "@/components/shared/pagination"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { fa } from "@/lib/i18n/fa"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

const PAGE_SIZE = 20

function parseFilters(searchParams: URLSearchParams): JobBrowseFilters & { job?: string } {
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10)

  return {
    q: searchParams.get("q") ?? undefined,
    location: searchParams.get("location") ?? undefined,
    skill_id: searchParams.get("skill_id") ?? undefined,
    job: searchParams.get("job") ?? undefined,
    page: Number.isNaN(page) || page < 1 ? 1 : page,
  }
}

function buildQueryString(filters: JobBrowseFilters & { job?: string }) {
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
  if (filters.job) {
    params.set("job", filters.job)
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page))
  }

  const query = params.toString()
  return query ? `?${query}` : ""
}

export function JobsSplitBrowse() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const listParams = useMemo(
    () => ({
      q: filters.q,
      location: filters.location,
      skill_id: filters.skill_id,
      page: filters.page,
      page_size: PAGE_SIZE,
    }),
    [filters.location, filters.page, filters.q, filters.skill_id]
  )

  const { data, isLoading, isError, refetch } = useJobsList(listParams)
  const results = useMemo(() => data?.results ?? [], [data?.results])
  const selectedJobId = filters.job ?? null

  const updateFilters = useCallback(
    (nextFilters: JobBrowseFilters & { job?: string }) => {
      router.push(`${pathname}${buildQueryString(nextFilters)}`, { scroll: false })
    },
    [pathname, router]
  )

  const selectJob = useCallback(
    (jobId: string) => {
      updateFilters({ ...filters, job: jobId })
    },
    [filters, updateFilters]
  )

  useEffect(() => {
    if (isLoading || results.length === 0) {
      return
    }

    const selectedExists = selectedJobId
      ? results.some((job) => job.id === selectedJobId)
      : false

    if (!selectedJobId || !selectedExists) {
      updateFilters({ ...filters, job: results[0].id })
    }
  }, [filters, isLoading, results, selectedJobId, updateFilters])

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1

  return (
    <div className="flex flex-col gap-4">
      <JobFiltersBar filters={filters} variant="hero" onChange={updateFilters} />

      {isLoading ? (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <div className="hidden min-h-[520px] rounded-xl border border-border bg-card lg:block">
            <JobCardSkeleton />
          </div>
          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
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
          <div className="flex min-h-[calc(100vh-14rem)] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm lg:min-h-[640px] lg:flex-row">
            <aside className="flex min-h-[320px] min-w-0 flex-1 flex-col border-b border-border lg:max-w-md lg:border-b-0 lg:border-e">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-medium text-foreground">
                  {fa.jobs.resultsCount(data?.count ?? results.length)}
                </p>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{fa.jobs.sortLabel}</span>
                  <select
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    defaultValue="relevant"
                  >
                    <option value="relevant">{fa.jobs.sortRelevant}</option>
                  </select>
                </label>
              </div>

              <div className="flex-1 overflow-y-auto">
                {results.map((job) => (
                  <JobListItem
                    key={job.id}
                    isSelected={job.id === selectedJobId}
                    job={job}
                    onSelect={() => selectJob(job.id)}
                  />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="border-t border-border p-3">
                  <Pagination
                    nextLabel={fa.jobs.nextPage}
                    onPageChange={(page) => updateFilters({ ...filters, page })}
                    page={filters.page ?? 1}
                    pageLabel={fa.jobs.pageLabel}
                    previousLabel={fa.jobs.previousPage}
                    totalPages={totalPages}
                  />
                </div>
              ) : null}
            </aside>

            <section className="min-h-[420px] min-w-0 flex-[1.35]">
              <JobDetailPanel jobId={selectedJobId} />
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
