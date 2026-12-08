import { create } from "zustand"

export type FollowChannel = "app" | "email" | "both"

export type FollowPrefs = {
  allJobs: boolean
  matchingOnly: boolean
  events: boolean
  channel: FollowChannel
}

export type MyReview = {
  role: string
  relation: "current" | "former" | "intern"
  years: string
  rating: number
  title: string
  pros: string
  cons: string
}

type CompanyPreviewState = {
  following: boolean
  prefs: FollowPrefs
  saved: Record<string, boolean>
  helpful: Record<string, boolean>
  alerts: Record<string, boolean>
  hiddenJobs: boolean
  myReview: MyReview | null
  follow: (prefs: FollowPrefs) => void
  unfollow: () => void
  toggleSaved: (id: string) => boolean
  toggleHelpful: (id: string) => void
  setAlert: (key: string) => void
  setHiddenJobs: (hidden: boolean) => void
  submitReview: (review: MyReview) => void
}

/** Session-only state for the company design preview (follow, saves, "helpful" votes, the user's own review). */
export const useCompanyPreviewStore = create<CompanyPreviewState>((set, get) => ({
  following: false,
  prefs: { allJobs: false, matchingOnly: true, events: false, channel: "app" },
  saved: {},
  helpful: {},
  alerts: {},
  hiddenJobs: false,
  myReview: null,
  follow: (prefs) => set({ following: true, prefs }),
  unfollow: () => set({ following: false }),
  toggleSaved: (id) => {
    const next = !get().saved[id]
    set((state) => ({ saved: { ...state.saved, [id]: next } }))
    return next
  },
  toggleHelpful: (id) => set((state) => ({ helpful: { ...state.helpful, [id]: !state.helpful[id] } })),
  setAlert: (key) => set((state) => ({ alerts: { ...state.alerts, [key]: true } })),
  setHiddenJobs: (hidden) => set({ hiddenJobs: hidden }),
  submitReview: (review) => set({ myReview: review }),
}))
