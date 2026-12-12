import { create } from "zustand"

/** Local state of the «درخواست‌ها» design preview (nothing is sent anywhere). */
type InterviewState = "pending" | "confirmed" | "rescheduled" | "declined"
type OfferState = "pending" | "accepted" | "declined"

type ApplicationsState = {
  /** Applications the seeker took back from the active list */
  withdrawn: string[]
  /** Time the follow-up message went out, e.g. "۱۱:۰۲" */
  followUpAt: string | null
  interview: InterviewState
  /** Two proposed slots, e.g. "دوشنبه ۲۴ • ۱۰:۳۰" */
  proposedSlots: string[]
  offer: OfferState
  addedSkills: string[]
  withdraw: (id: string) => void
  restore: (id: string) => void
  sendFollowUp: (time: string) => void
  setInterview: (state: InterviewState, slots?: string[]) => void
  setOffer: (state: OfferState) => void
  addSkill: (name: string) => void
  removeSkill: (name: string) => void
  reset: () => void
}

const initial = {
  withdrawn: [] as string[],
  followUpAt: null,
  interview: "pending" as InterviewState,
  proposedSlots: [] as string[],
  offer: "pending" as OfferState,
  addedSkills: [] as string[],
}

export const useApplicationsStore = create<ApplicationsState>((set) => ({
  ...initial,
  withdraw: (id) => set((state) => ({ withdrawn: state.withdrawn.includes(id) ? state.withdrawn : [...state.withdrawn, id] })),
  restore: (id) => set((state) => ({ withdrawn: state.withdrawn.filter((item) => item !== id) })),
  sendFollowUp: (followUpAt) => set({ followUpAt }),
  setInterview: (interview, proposedSlots = []) => set({ interview, proposedSlots }),
  setOffer: (offer) => set({ offer }),
  addSkill: (name) =>
    set((state) => ({ addedSkills: state.addedSkills.includes(name) ? state.addedSkills : [...state.addedSkills, name] })),
  removeSkill: (name) => set((state) => ({ addedSkills: state.addedSkills.filter((skill) => skill !== name) })),
  reset: () => set(initial),
}))
