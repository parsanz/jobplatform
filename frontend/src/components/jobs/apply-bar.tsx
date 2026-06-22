"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { IncompleteProfileDialog } from "@/components/applications/incomplete-profile-dialog"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  getProfileCompletenessIssues,
  isProfileComplete,
} from "@/lib/applications/helpers"
import { apiClient, isApiErrorResponse } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import type { ApplicationSummary } from "@/lib/validations/applications"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"
import { showToast } from "@/stores/toast-store"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type ApplyBarProps = {
  jobId: string
  jobTitle: string
}

export function ApplyBar({ jobId, jobTitle }: ApplyBarProps) {
  const hasHydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const sessionUser = hasHydrated ? user : null
  const isSeeker = sessionUser?.role === "job_seeker"

  const [profile, setProfile] = useState<SeekerProfile | null>(null)
  const [existingApplication, setExistingApplication] = useState<ApplicationSummary | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isApplying, setIsApplying] = useState(false)
  const [isChecklistOpen, setIsChecklistOpen] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  useEffect(() => {
    if (!isSeeker) {
      return
    }

    let isMounted = true

    async function loadSeekerState() {
      setIsLoading(true)
      try {
        const [profileResponse, applicationsResponse] = await Promise.all([
          apiClient.get<SeekerProfile>("/me/profile/"),
          apiClient.get<ApplicationSummary[]>("/me/applications/"),
        ])
        if (!isMounted) {
          return
        }
        setProfile(profileResponse.data)
        const match = applicationsResponse.data.find((item) => item.job.id === jobId)
        setExistingApplication(match ?? null)
      } catch {
        if (isMounted) {
          setProfile(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadSeekerState()

    return () => {
      isMounted = false
    }
  }, [isSeeker, jobId])

  if (!hasHydrated) {
    return null
  }

  if (!sessionUser) {
    const loginHref = `/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`
    return (
      <section className="sticky bottom-0 z-10 -mx-6 border-t border-primary/15 bg-card/95 px-6 py-4 backdrop-blur md:static md:mx-0 md:rounded-xl md:border md:shadow-md md:shadow-primary/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">{fa.jobs.applyGuestHint}</p>
          <Button asChild className="min-h-11 w-full sm:w-auto">
            <Link href={loginHref}>{fa.jobs.signInToApply}</Link>
          </Button>
        </div>
      </section>
    )
  }

  if (!isSeeker) {
    return null
  }

  const completenessIssues = getProfileCompletenessIssues(profile)
  const profileComplete = isProfileComplete(profile)

  const handleApplyClick = () => {
    if (existingApplication) {
      return
    }
    if (!profileComplete) {
      setIsChecklistOpen(true)
      return
    }
    setIsConfirmOpen(true)
  }

  const handleConfirmApply = async () => {
    setIsApplying(true)
    try {
      const response = await apiClient.post<ApplicationSummary>(`/jobs/${jobId}/apply/`)
      setExistingApplication(response.data)
      setIsConfirmOpen(false)
      showToast(fa.apply.success)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data
      if (isApiErrorResponse(data)) {
        const message = translateApiErrorMessage(data.errors[0]?.message ?? fa.apply.failed)
        showToast(message, "destructive")
      } else {
        showToast(fa.apply.failed, "destructive")
      }
    } finally {
      setIsApplying(false)
    }
  }

  return (
    <>
      <section className="sticky bottom-0 z-10 -mx-6 border-t border-primary/15 bg-card/95 px-6 py-4 backdrop-blur md:static md:mx-0 md:rounded-xl md:border md:shadow-md md:shadow-primary/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {existingApplication ? (
            <>
              <p className="text-sm text-muted-foreground">{fa.apply.alreadyApplied}</p>
              <ApplicationStatusBadge status={existingApplication.status} />
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {profileComplete ? fa.apply.readyHint : fa.apply.incompleteHint}
              </p>
              <Button
                className="min-h-11 w-full sm:w-auto"
                disabled={isLoading || isApplying}
                onClick={handleApplyClick}
                type="button"
              >
                {isApplying ? fa.apply.applying : fa.apply.submit}
              </Button>
            </>
          )}
        </div>
      </section>

      <ConfirmDialog
        cancelLabel={fa.apply.confirmCancel}
        confirmLabel={fa.apply.confirmSubmit}
        description={fa.apply.confirmDescription(jobTitle)}
        isConfirming={isApplying}
        onConfirm={handleConfirmApply}
        onOpenChange={setIsConfirmOpen}
        open={isConfirmOpen}
        title={fa.apply.confirmTitle}
      />

      <IncompleteProfileDialog
        issues={completenessIssues}
        onOpenChange={setIsChecklistOpen}
        open={isChecklistOpen}
      />
    </>
  )
}
