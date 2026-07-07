"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

import { IncompleteProfileDialog } from "@/components/applications/incomplete-profile-dialog"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useApplyToJobMutation } from "@/lib/api/hooks/jobs/apply"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeProfileQuery } from "@/lib/api/hooks/me/profile"
import { isApiErrorResponse } from "@/lib/api/client"
import {
  getProfileCompletenessIssues,
  isProfileComplete,
} from "@/lib/applications/helpers"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type ApplyBarProps = {
  jobId: string
  jobTitle: string
  embedded?: boolean
  submitLabel?: string
  placement?: "default" | "footer"
}

export function ApplyBar({
  jobId,
  jobTitle,
  embedded = false,
  submitLabel,
  placement = "default",
}: ApplyBarProps) {
  const hasHydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const sessionUser = hasHydrated ? user : null
  const isSeeker = sessionUser?.role === "job_seeker"

  const [isChecklistOpen, setIsChecklistOpen] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const { data: profile, isLoading: isProfileLoading } = useMeProfileQuery({
    enabled: isSeeker,
  })
  const { data: applications = [] } = useMeApplicationsQuery(undefined, {
    enabled: isSeeker,
  })
  const applyMutation = useApplyToJobMutation(jobId)

  const existingApplication = useMemo(
    () => applications.find((item) => item.job.id === jobId) ?? null,
    [applications, jobId]
  )

  const applyLabel = submitLabel ?? fa.apply.submit
  const sectionClassName =
    placement === "footer"
      ? "sticky bottom-0 z-10 border-t border-border bg-card/95 px-5 py-4 backdrop-blur lg:static lg:backdrop-blur-none"
      : "sticky bottom-0 z-10 -mx-6 border-t border-primary/15 bg-card/95 px-6 py-4 backdrop-blur md:static md:mx-0 md:rounded-xl md:border md:shadow-md md:shadow-primary/5"

  if (!hasHydrated) {
    return null
  }

  if (!sessionUser) {
    const loginHref = `/login?next=${encodeURIComponent(`/jobs?job=${jobId}`)}`
    if (embedded) {
      return (
        <Button asChild className="h-9 bg-success px-3 text-xs font-semibold text-success-foreground hover:bg-success/90">
          <Link href={loginHref}>{applyLabel}</Link>
        </Button>
      )
    }
    return (
      <section className={sectionClassName}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">{fa.jobs.applyGuestHint}</p>
          <Button asChild className="min-h-11 w-full bg-success text-success-foreground hover:bg-success/90 sm:w-auto">
            <Link href={loginHref}>{fa.jobs.signInToApply}</Link>
          </Button>
        </div>
      </section>
    )
  }

  if (!isSeeker) {
    return null
  }

  const completenessIssues = getProfileCompletenessIssues(profile ?? null)
  const profileComplete = isProfileComplete(profile ?? null)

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
    try {
      await applyMutation.mutateAsync()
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
    }
  }

  if (embedded) {
    return (
      <>
        {existingApplication ? (
          <div className="flex flex-col items-stretch gap-2">
            <ApplicationStatusBadge status={existingApplication.status} />
            <p className="text-center text-xs text-muted-foreground">{fa.apply.alreadyApplied}</p>
          </div>
        ) : (
          <Button
            className="h-9 bg-success px-3 text-xs font-semibold text-success-foreground hover:bg-success/90"
            disabled={isProfileLoading || applyMutation.isPending}
            onClick={handleApplyClick}
            type="button"
          >
            {applyMutation.isPending ? fa.apply.applying : applyLabel}
          </Button>
        )}

        <ConfirmDialog
          cancelLabel={fa.apply.confirmCancel}
          confirmLabel={fa.apply.confirmSubmit}
          description={fa.apply.confirmDescription(jobTitle)}
          isConfirming={applyMutation.isPending}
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

  return (
    <>
      <section className={sectionClassName}>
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
                className="min-h-11 w-full bg-success text-success-foreground hover:bg-success/90 sm:w-auto"
                disabled={isProfileLoading || applyMutation.isPending}
                onClick={handleApplyClick}
                type="button"
              >
                {applyMutation.isPending ? fa.apply.applying : applyLabel}
              </Button>
            </>
          )}
        </div>
      </section>

      <ConfirmDialog
        cancelLabel={fa.apply.confirmCancel}
        confirmLabel={fa.apply.confirmSubmit}
        description={fa.apply.confirmDescription(jobTitle)}
        isConfirming={applyMutation.isPending}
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
