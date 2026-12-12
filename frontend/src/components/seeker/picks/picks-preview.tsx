"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import { PicksNotification, PicksReview, PicksSent, PicksSettings } from "./picks-flow"
import { PicksEmpty, PicksLoading, PicksScreen } from "./picks-screen"
import { usePicksStore } from "./picks-store"

/**
 * Smart picks design preview with sample data.
 * ?view=review|sent|settings|notify, ?state=empty|loading|selected|answered.
 */
export function PicksPreview() {
  const params = useSearchParams()
  const view = params.get("view")
  const state = params.get("state")

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view, state])

  useEffect(() => {
    const store = usePicksStore.getState()
    if (state === "selected") store.selectAll(["ava", "setare"])
    if (state === "answered") {
      store.selectAll(["ava", "setare"])
      store.answer("two-weeks", true)
    }
  }, [state])

  if (view === "notify") return <PicksNotification />
  if (view === "review") return <PicksReview />
  if (view === "sent") return <PicksSent count={Number(params.get("n")) || 2} />
  if (view === "settings") return <PicksSettings />
  if (state === "loading") return <PicksLoading />
  if (state === "empty") return <PicksEmpty />
  return <PicksScreen />
}
