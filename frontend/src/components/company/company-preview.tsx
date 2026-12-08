"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import { CompanyOverview, CompanySkeleton } from "./company-overview"
import { CompanyInterviewsView, CompanyJobsView, CompanyReviewsView, WriteReviewView } from "./company-subpages"

/**
 * Company page design preview with sample data.
 * ?view=jobs|reviews|write|interviews opens the sub-pages; ?state=loading|no-jobs shows those states.
 */
export function CompanyPreview() {
  const params = useSearchParams()
  const view = params.get("view")
  const state = params.get("state")

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view])

  if (state === "loading") return <CompanySkeleton />
  if (view === "jobs") return <CompanyJobsView initialFilter={params.get("filter")} key={params.get("filter") ?? "all"} />
  if (view === "reviews") return <CompanyReviewsView />
  if (view === "write") return <WriteReviewView />
  if (view === "interviews") return <CompanyInterviewsView />
  return <CompanyOverview noJobs={state === "no-jobs"} />
}
