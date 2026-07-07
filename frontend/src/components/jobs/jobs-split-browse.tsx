"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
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
import { sortJobs, type JobSortOption } from "@/lib/jobs/sort"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

const PAGE_SIZE = 20

type BrowseFilters = JobBrowseFilters & {
  job?: string
  sort?: JobSortOption
}

function parseSort(value: string | null): JobSortOption {
  if (value === "newest" || value === "oldest") {
    return value
  }
  return "relevant"
}

function parseFilters(searchParams: URLSearchParams): BrowseFilters {
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10)

  return {
    q: searchParams.get("q") ?? undefined,
    location: searchParams.get("location") ?? undefined,
    skill_id: searchParams.get("skill_id") ?? undefined,
    company_id: searchParams.get("company_id") ?? undefined,
    job: searchParams.get("job") ?? undefined,
    sort: parseSort(searchParams.get("sort")),
    page: Number.isNaN(page) || page < 1 ? 1 : page,
  }
}

function buildQueryString(filters: BrowseFilters) {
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
  if (filters.job) {
    params.set("job", filters.job)
  }
  if (filters.sort && filters.sort !== "relevant") {
    params.set("sort", filters.sort)
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page))
  }

  const query = params.toString()
  return query ? `?${query}` : ""
}

function isLargeScreen() {
  if (typeof window === "undefined") {
    return true
  }
  return window.matchMedia("(min-width: 1024px)").matches
}

export function JobsSplitBrowse() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const [mobileShowDetail, setMobileShowDetail] = useState(false)

  const listParams = useMemo(
    () => ({
      q: filters.q,
      location: filters.location,
      skill_id: filters.skill_id,
      company_id: filters.company_id,
      page: filters.page,
      page_size: PAGE_SIZE,
    }),
    [filters.company_id, filters.location, filters.page, filters.q, filters.skill_id]
  )

  const { data, isLoading, isError, refetch } = useJobsList(listParams)
  const results = useMemo(() => {
    const items = data?.results ?? []
    return sortJobs(items, filters.sort ?? "relevant")
  }, [data?.results, filters.sort])
  const selectedJobId = filters.job ?? null

  const updateFilters = useCallback(
    (nextFilters: BrowseFilters) => {
      router.push(`${pathname}${buildQueryString(nextFilters)}`, { scroll: false })
    },
    [pathname, router]
  )

  const selectJob = useCallback(
    (jobId: string) => {
      updateFilters({ ...filters, job: jobId })
      if (!isLargeScreen()) {
        setMobileShowDetail(true)
      }
    },
    [filters, updateFilters]
  )

  const backToList = useCallback(() => {
    setMobileShowDetail(false)
    updateFilters({ ...filters, job: undefined })
  }, [filters, updateFilters])

  useEffect(() => {
    if (isLoading || results.length === 0) {
      return
    }

    if (!isLargeScreen() && mobileShowDetail) {
      return
    }

    const selectedExists = selectedJobId
      ? results.some((job) => job.id === selectedJobId)
      : false

    if (!selectedJobId) {
      if (isLargeScreen()) {
        updateFilters({ ...filters, job: results[0].id })
      }
      return
    }

    if (!selectedExists) {
      updateFilters({ ...filters, job: results[0].id })
    }
  }, [filters, isLoading, mobileShowDetail, results, selectedJobId, updateFilters])

  useEffect(() => {
    if (selectedJobId && !isLargeScreen()) {
      setMobileShowDetail(true)
    }
  }, [selectedJobId])

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1
  const showMobileDetail = mobileShowDetail && Boolean(selectedJobId)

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
        <div className="flex min-h-[calc(100vh-14rem)] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm lg:min-h-[640px] lg:flex-row">
          <aside
            className={cn(
              "flex min-h-[320px] min-w-0 flex-1 flex-col border-b border-border lg:max-w-md lg:border-b-0 lg:border-e",
              showMobileDetail && "hidden lg:flex"
            )}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-medium text-foreground">
                {fa.jobs.resultsCount(data?.count ?? results.length)}
              </p>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{fa.jobs.sortLabel}</span>
                <select
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                  onChange={(event) =>
                    updateFilters({
                      ...filters,
                      sort: parseSort(event.target.value),
                      page: 1,
                    })
                  }
                  value={filters.sort ?? "relevant"}
                >
                  <option value="relevant">{fa.jobs.sortRelevant}</option>
                  <option value="newest">{fa.jobs.sortNewest}</option>
                  <option value="oldest">{fa.jobs.sortOldest}</option>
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

          <section
            className={cn(
              "min-h-[420px] min-w-0 flex-[1.35]",
              !showMobileDetail && "hidden lg:block"
            )}
          >
            <JobDetailPanel
              jobId={selectedJobId}
              onBack={showMobileDetail ? backToList : undefined}
            />
          </section>
        </div>
      ) : null}
    </div>
  )
}
