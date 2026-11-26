"use client"

import { useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { RotateCw, WifiOff } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { useLogoutMutation } from "@/lib/api/hooks/auth/logout"
import { useMeProfileQuery, useUpdateMeProfileMutation } from "@/lib/api/hooks/me/profile"
import { useUpdateMeProfileSkillsMutation } from "@/lib/api/hooks/me/profile-skills"
import { downloadMeResume, uploadMeResume } from "@/lib/api/hooks/me/resume"
import { useSkillsList } from "@/lib/api/hooks/skills/list"
import { queryKeys } from "@/lib/api/query-keys"
import { useAuthStore } from "@/stores/auth-store"
import { useProfileSettingsHydrated } from "@/stores/profile-settings-store"

import { ProfileLayout, ProfileScreen, ProfileSkeleton } from "./profile-screen"
import { ProfileTopBar } from "./profile-hero"
import type { ProfileActions, ProfileExtras } from "./types"

// The API stores only name, headline, city, bio, skills and the resume, so no extras are shown live.
const LIVE_EXTRAS: ProfileExtras = {}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const subscribeNoop = () => () => undefined

/** The seeker profile backed by the real API. */
export function SeekerProfileLive() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const profileQuery = useMeProfileQuery()
  const skillsQuery = useSkillsList()
  const updateProfile = useUpdateMeProfileMutation()
  const updateSkills = useUpdateMeProfileSkillsMutation()
  const logoutMutation = useLogoutMutation()
  const clearSession = useAuthStore((state) => state.clearSession)
  const settingsReady = useProfileSettingsHydrated()
  const origin = useSyncExternalStore(subscribeNoop, () => window.location.origin, () => "")

  const profile = profileQuery.data
  const actions: ProfileActions = {
      saveProfile: (values) => updateProfile.mutateAsync(values),
      saveSkills: (skillIds) => updateSkills.mutateAsync({ skill_ids: skillIds }),
      uploadResume: async (file, options) => {
        const formData = new FormData()
        formData.append("file", file)
        const saved = await uploadMeResume(formData, options)
        queryClient.setQueryData(queryKeys.me.profile(), saved)
        return saved
      },
      viewResume: async () => {
        // open the tab synchronously so pop-up blockers allow it
        const tab = window.open("", "_blank")
        try {
          const blob = await downloadMeResume()
          const url = URL.createObjectURL(blob)
          if (tab) tab.location.href = url
          else window.open(url, "_blank")
        } catch (error) {
          tab?.close()
          throw error
        }
      },
      downloadResume: async () => {
        const blob = await downloadMeResume()
        saveBlob(blob, profile?.resume?.original_filename ?? "resume.pdf")
      },
      logout: async () => {
        try {
          await logoutMutation.mutateAsync()
        } catch {
          // clear the local session even if the server call fails
        }
        clearSession()
        router.push("/")
      },
  }

  if (profileQuery.isLoading || !settingsReady) {
    return <ProfileSkeleton />
  }

  if (profileQuery.isError || !profile) {
    return (
      <ProfileLayout
        identity={
          <div className="flex flex-col items-center gap-3 rounded-[22px] bg-white px-6 py-10 text-center shadow-ios-card">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-tint-red text-ios-red">
              <WifiOff aria-hidden="true" className="size-7" strokeWidth={2} />
            </span>
            <p className="text-[17px] font-semibold text-label">پروفایل بارگذاری نشد</p>
            <p className="text-[13px] font-normal text-label-tertiary">
              اتصال به سرور برقرار نشد. اینترنتت رو بررسی کن و دوباره امتحان کن.
            </p>
            <IosButton className="mt-2" onClick={() => void profileQuery.refetch()} size="sm">
              <RotateCw aria-hidden="true" strokeWidth={2.4} />
              تلاش دوباره
            </IosButton>
          </div>
        }
        topBar={<ProfileTopBar onSettings={() => undefined} onShare={() => undefined} />}
      >
        {null}
      </ProfileLayout>
    )
  }

  return (
    <ProfileScreen
      actions={actions}
      extras={LIVE_EXTRAS}
      profile={profile}
      shareUrl={`${origin}/u/${profile.id}`}
      skillsCatalog={skillsQuery.data?.results ?? []}
      skillsCatalogLoading={skillsQuery.isLoading}
    />
  )
}
