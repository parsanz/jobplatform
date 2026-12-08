"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

import { JobDetailPage, JobLoadError, JobSkeleton, type JobMode } from "./job-detail-page"
import { JobSentView } from "./job-sent"
import { useJobPreviewStore } from "./job-store"

/**
 * Job detail design preview with sample data.
 * ?view=sent shows the confirmation screen.
 * ?state=loading|error|expired|applied|no-resume shows those states.
 */
export function JobPreview() {
  const params = useSearchParams()
  const view = params.get("view")
  const state = params.get("state")
  const [recovered, setRecovered] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view, state])

  // Each state link starts from a clean slate; "applied" opens with a seen application.
  useEffect(() => {
    if (view === "sent") return
    const store = useJobPreviewStore.getState()
    if (state === "applied") store.apply("۱۰:۴۲", true)
    else if (state) store.withdraw()
    if (state === "no-resume") store.setUploadedResume(null)
  }, [state, view])

  if (view === "sent") return <JobSentView />
  if (state === "loading") return <JobSkeleton />
  if (state === "error" && !recovered) return <JobLoadError onRetry={() => setRecovered(true)} />

  const mode: JobMode = state === "expired" ? "expired" : state === "no-resume" ? "no-resume" : "default"
  return <JobDetailPage key={mode} mode={mode} />
}
