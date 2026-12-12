"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"

import { nowTime } from "@/components/job/job-store"
import { showToast } from "@/stores/toast-store"

import { ApplicationDetail } from "./application-detail"
import { BRANDS } from "./applications-data"
import { ApplicationsEmpty, ApplicationsError, ApplicationsScreen, ApplicationsSkeleton } from "./applications-screen"
import { useApplicationsStore } from "./applications-store"

/**
 * «درخواست‌ها» list preview with sample data.
 * ?tab=archive opens the archive; ?state=empty|loading|error|withdrawn shows those states.
 */
export function ApplicationsPreview() {
  const params = useSearchParams()
  const state = params.get("state")
  const tab = params.get("tab") === "archive" ? "archive" : "active"
  const [recovered, setRecovered] = useState(false)
  const seeded = useRef<string | null>(null)

  useEffect(() => {
    if (!state || seeded.current === state) return
    seeded.current = state
    const store = useApplicationsStore.getState()
    if (state === "withdrawn") {
      store.reset()
      window.setTimeout(() => {
        store.withdraw("arian")
        showToast("درخواست پس گرفته شد", "default", {
          description: `${BRANDS.arian.name} دیگه رزومه‌ت رو نمی‌بینه`,
          action: { label: "برگردون", onClick: () => useApplicationsStore.getState().restore("arian") },
        })
      }, 600)
    }
  }, [state])

  if (state === "loading") return <ApplicationsSkeleton />
  if (state === "empty") return <ApplicationsEmpty />
  if (state === "error" && !recovered) return <ApplicationsError onRetry={() => setRecovered(true)} />
  return <ApplicationsScreen initialTab={tab} key={tab} />
}

/**
 * Single application preview.
 * ?id=arian|nila|novin|arvin|raham|digino|alborz|setare-shop, ?view=offer,
 * ?state=confirmed|rescheduled (interview) or followed (follow-up already sent).
 */
export function ApplicationPreview() {
  const params = useSearchParams()
  const id = params.get("id")
  const view = params.get("view")
  const state = params.get("state")

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [id, view])

  useEffect(() => {
    if (!state) return
    const store = useApplicationsStore.getState()
    if (state === "confirmed") store.setInterview("confirmed")
    if (state === "rescheduled") store.setInterview("rescheduled", ["دوشنبه ۲۴ • ۱۰:۳۰", "دوشنبه ۲۴ • ۱۵:۳۰"])
    if (state === "followed") store.sendFollowUp(nowTime())
    if (state === "accepted") store.setOffer("accepted")
  }, [state])

  return <ApplicationDetail id={id} key={`${id}-${view}`} view={view} />
}
