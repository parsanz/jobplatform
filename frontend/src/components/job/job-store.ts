import { create } from "zustand"

/** Local state of the job detail design preview (nothing is sent anywhere). */
type JobPreviewState = {
  saved: boolean
  /** Time the application was sent, e.g. "۱۰:۴۲"; null = not applied */
  appliedAt: string | null
  /** The employer already opened the resume */
  seen: boolean
  /** Alert for similar jobs (expired state) */
  similarAlert: boolean
  /** Skills the seeker added from the match sheet */
  addedSkills: string[]
  /** A resume file picked during the flow */
  uploadedResume: { name: string; size: string } | null
  setSaved: (saved: boolean) => void
  apply: (time: string, seen?: boolean) => void
  withdraw: () => void
  setSimilarAlert: (on: boolean) => void
  addSkill: (name: string) => void
  removeSkill: (name: string) => void
  setUploadedResume: (file: { name: string; size: string } | null) => void
}

export const useJobPreviewStore = create<JobPreviewState>((set) => ({
  saved: false,
  appliedAt: null,
  seen: false,
  similarAlert: false,
  addedSkills: [],
  uploadedResume: null,
  setSaved: (saved) => set({ saved }),
  apply: (time, seen = false) => set({ appliedAt: time, seen, saved: true }),
  withdraw: () => set({ appliedAt: null, seen: false }),
  setSimilarAlert: (similarAlert) => set({ similarAlert }),
  addSkill: (name) =>
    set((state) => ({ addedSkills: state.addedSkills.includes(name) ? state.addedSkills : [...state.addedSkills, name] })),
  removeSkill: (name) => set((state) => ({ addedSkills: state.addedSkills.filter((skill) => skill !== name) })),
  setUploadedResume: (uploadedResume) => set({ uploadedResume }),
}))

/** "10:42" in Persian digits */
export function nowTime() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])
}
