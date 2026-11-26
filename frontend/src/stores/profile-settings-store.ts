import { useSyncExternalStore } from "react"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export type OpenToWorkAudience = "employers" | "all"

/**
 * Profile visibility preferences. The API has no fields for these yet, so they live on this
 * device only. Move them to the backend before relying on them for real privacy.
 */
type ProfileSettingsState = {
  openToWork: boolean
  audience: OpenToWorkAudience
  searchable: boolean
  hiddenFromCurrentCompany: boolean
  showPhone: boolean
  publicLink: boolean
  starredSkillIds: string[]
  setOpenToWork: (value: boolean) => void
  setAudience: (value: OpenToWorkAudience) => void
  setSearchable: (value: boolean) => void
  setHiddenFromCurrentCompany: (value: boolean) => void
  setShowPhone: (value: boolean) => void
  setPublicLink: (value: boolean) => void
  setStarredSkillIds: (ids: string[]) => void
}

export const MAX_STARRED_SKILLS = 3

export const useProfileSettingsStore = create<ProfileSettingsState>()(
  persist(
    (set) => ({
      openToWork: true,
      audience: "employers",
      searchable: true,
      hiddenFromCurrentCompany: true,
      showPhone: false,
      publicLink: true,
      starredSkillIds: [],
      setOpenToWork: (openToWork) => set({ openToWork }),
      setAudience: (audience) => set({ audience }),
      setSearchable: (searchable) => set({ searchable }),
      setHiddenFromCurrentCompany: (hiddenFromCurrentCompany) => set({ hiddenFromCurrentCompany }),
      setShowPhone: (showPhone) => set({ showPhone }),
      setPublicLink: (publicLink) => set({ publicLink }),
      setStarredSkillIds: (ids) => set({ starredSkillIds: ids.slice(0, MAX_STARRED_SKILLS) }),
    }),
    {
      name: "jobplatform-profile-settings",
      storage: createJSONStorage(() => localStorage),
    }
  )
)

/** True once the saved settings were read from localStorage (avoids SSR mismatches). */
export function useProfileSettingsHydrated() {
  return useSyncExternalStore(
    (onChange) => useProfileSettingsStore.persist.onFinishHydration(onChange),
    () => useProfileSettingsStore.persist.hasHydrated(),
    () => false
  )
}
