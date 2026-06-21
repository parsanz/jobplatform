import { useSyncExternalStore } from "react"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type AuthUser = {
  id: string
  email: string
  role: "job_seeker" | "employer"
}

type AuthState = {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  setSession: (tokens: { access: string; refresh: string }, user: AuthUser) => void
  updateTokens: (tokens: { access: string; refresh: string }) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setSession: (tokens, user) =>
        set({
          accessToken: tokens.access,
          refreshToken: tokens.refresh,
          user,
        }),
      updateTokens: (tokens) =>
        set({
          accessToken: tokens.access,
          refreshToken: tokens.refresh,
        }),
      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
        }),
    }),
    {
      name: "jobplatform-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)

export function useAuthHydrated() {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined" || !useAuthStore.persist) {
        return () => {}
      }
      return useAuthStore.persist.onFinishHydration(onStoreChange)
    },
    () => {
      if (typeof window === "undefined" || !useAuthStore.persist) {
        return false
      }
      return useAuthStore.persist.hasHydrated()
    },
    () => false
  )
}
