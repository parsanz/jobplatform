import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { PublicJobCard } from "@/lib/validations/public-jobs"

type SavedJobsState = {
  jobs: Record<string, PublicJobCard>
  toggleSaved: (job: PublicJobCard) => void
  removeSaved: (jobId: string) => void
  isSaved: (jobId: string) => boolean
}

export const useSavedJobsStore = create<SavedJobsState>()(
  persist(
    (set, get) => ({
      jobs: {},
      toggleSaved: (job) =>
        set((state) => {
          if (state.jobs[job.id]) {
            const next = { ...state.jobs }
            delete next[job.id]
            return { jobs: next }
          }
          return { jobs: { ...state.jobs, [job.id]: job } }
        }),
      removeSaved: (jobId) =>
        set((state) => {
          if (!state.jobs[jobId]) {
            return state
          }
          const next = { ...state.jobs }
          delete next[jobId]
          return { jobs: next }
        }),
      isSaved: (jobId) => Boolean(get().jobs[jobId]),
    }),
    {
      name: "jobplatform-saved-jobs",
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export function getSavedJobsList(): PublicJobCard[] {
  return Object.values(useSavedJobsStore.getState().jobs)
}
