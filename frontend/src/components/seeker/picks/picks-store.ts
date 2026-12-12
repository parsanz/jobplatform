import { create } from "zustand"

/** Local state of the smart picks design preview (nothing is sent anywhere). */
type PicksState = {
  selected: string[]
  dismissed: string[]
  sent: string[]
  /** Answer to Setare's "when can you start?" question */
  startAnswer: string | null
  rememberAnswer: boolean
  messages: Record<string, string>
  minMatch: "60" | "70" | "80"
  urgent: boolean
  digest: boolean
  toggle: (id: string) => void
  selectAll: (ids: string[]) => void
  clear: () => void
  dismiss: (id: string) => void
  undismiss: (id: string) => void
  answer: (value: string, remember: boolean) => void
  setMessage: (id: string, text: string) => void
  markSent: (ids: string[]) => void
  setMinMatch: (value: "60" | "70" | "80") => void
  setUrgent: (on: boolean) => void
  setDigest: (on: boolean) => void
  reset: () => void
}

const initial = {
  selected: [] as string[],
  dismissed: [] as string[],
  sent: [] as string[],
  startAnswer: null,
  rememberAnswer: true,
  messages: {} as Record<string, string>,
  minMatch: "70" as const,
  urgent: true,
  digest: true,
}

export const usePicksStore = create<PicksState>((set) => ({
  ...initial,
  toggle: (id) =>
    set((state) => ({
      selected: state.selected.includes(id) ? state.selected.filter((item) => item !== id) : [...state.selected, id],
    })),
  selectAll: (ids) => set({ selected: ids }),
  clear: () => set({ selected: [] }),
  dismiss: (id) =>
    set((state) => ({
      dismissed: [...state.dismissed, id],
      selected: state.selected.filter((item) => item !== id),
    })),
  undismiss: (id) => set((state) => ({ dismissed: state.dismissed.filter((item) => item !== id) })),
  answer: (startAnswer, rememberAnswer) => set({ startAnswer, rememberAnswer }),
  setMessage: (id, text) => set((state) => ({ messages: { ...state.messages, [id]: text } })),
  markSent: (ids) => set((state) => ({ sent: [...state.sent, ...ids], selected: [] })),
  setMinMatch: (minMatch) => set({ minMatch }),
  setUrgent: (urgent) => set({ urgent }),
  setDigest: (digest) => set({ digest }),
  reset: () => set(initial),
}))
