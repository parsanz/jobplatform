"use client"

import { useState } from "react"
import { FileText } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  formatApplicantSkills,
  getSelectableStatuses,
  isTerminalStatus,
} from "@/lib/applications/employer-helpers"
import { applicationStatusLabel } from "@/lib/applications/helpers"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import type { ApplicationStatus } from "@/lib/validations/applications"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

type ApplicantRowProps = {
  applicant: EmployerApplicationSummary
  showJobTitle?: boolean
  onStatusUpdated: (updated: EmployerApplicationSummary) => void
}

export function ApplicantRow({ applicant, showJobTitle = false, onStatusUpdated }: ApplicantRowProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<ApplicationStatus | null>(null)

  const selectableStatuses = getSelectableStatuses(applicant.status)
  const skillsLabel = formatApplicantSkills(applicant.seeker.skills)

  const applyStatusChange = async (newStatus: ApplicationStatus) => {
    setIsUpdating(true)
    try {
      const response = await apiClient.patch<EmployerApplicationSummary>(
        `/me/applications/${applicant.id}/status/`,
        { status: newStatus }
      )
      onStatusUpdated(response.data)
      showToast(fa.employerApplicants.statusUpdateSuccess)
    } catch {
      showToast(fa.employerApplicants.statusUpdateFailed, "destructive")
    } finally {
      setIsUpdating(false)
      setPendingStatus(null)
      setRejectDialogOpen(false)
    }
  }

  const handleStatusSelect = (newStatus: ApplicationStatus) => {
    if (newStatus === applicant.status || isUpdating) {
      return
    }
    if (newStatus === "rejected") {
      setPendingStatus(newStatus)
      setRejectDialogOpen(true)
      return
    }
    void applyStatusChange(newStatus)
  }

  const handleViewResume = async () => {
    setIsDownloading(true)
    try {
      const response = await apiClient.get<Blob>(`/me/applications/${applicant.id}/resume/`, {
        responseType: "blob",
      })
      const url = window.URL.createObjectURL(response.data)
      window.open(url, "_blank", "noopener,noreferrer")
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000)
    } catch {
      showToast(fa.employerApplicants.resumeViewFailed, "destructive")
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <>
      <article className="surface-card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-primary">{applicant.seeker.full_name}</h2>
            <ApplicationStatusBadge status={applicant.status} />
          </div>
          {applicant.seeker.headline ? (
            <p className="mt-1 text-sm text-muted-foreground">{applicant.seeker.headline}</p>
          ) : null}
          {showJobTitle ? (
            <p className="mt-1 text-sm font-medium text-foreground">{applicant.job.title}</p>
          ) : null}
          {skillsLabel ? (
            <p className="mt-2 text-xs text-muted-foreground">{skillsLabel}</p>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">
            {fa.employerApplicants.appliedAt}{" "}
            {new Intl.DateTimeFormat("fa-IR", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }).format(new Date(applicant.applied_at))}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            disabled={isDownloading}
            size="sm"
            type="button"
            variant="ghost"
            onClick={() => void handleViewResume()}
          >
            <FileText aria-hidden="true" className="size-4" />
            {fa.employerApplicants.viewResumeFor(applicant.seeker.full_name)}
          </Button>

          {isTerminalStatus(applicant.status) ? (
            <span className="text-sm text-muted-foreground">
              {applicationStatusLabel(applicant.status)}
            </span>
          ) : (
            <select
              aria-label={fa.employerApplicants.statusAriaLabel(applicant.seeker.full_name)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              disabled={isUpdating}
              value={applicant.status}
              onChange={(event) =>
                handleStatusSelect(event.target.value as ApplicationStatus)
              }
            >
              {selectableStatuses.map((status) => (
                <option key={status} value={status}>
                  {applicationStatusLabel(status)}
                </option>
              ))}
            </select>
          )}
        </div>
      </article>

      <ConfirmDialog
        cancelLabel={fa.employerApplicants.rejectCancel}
        confirmLabel={
          isUpdating ? fa.employerApplicants.rejectConfirming : fa.employerApplicants.rejectConfirm
        }
        description={fa.employerApplicants.rejectDescription(applicant.seeker.full_name)}
        destructive
        isConfirming={isUpdating}
        open={rejectDialogOpen}
        title={fa.employerApplicants.rejectTitle}
        onConfirm={() => {
          if (pendingStatus) {
            void applyStatusChange(pendingStatus)
          }
        }}
        onOpenChange={(open) => {
          setRejectDialogOpen(open)
          if (!open) {
            setPendingStatus(null)
          }
        }}
      />
    </>
  )
}

type JobFilterSelectProps = {
  jobs: Array<{ id: string; title: string }>
  value: string
  onChange: (jobId: string) => void
}

export function JobFilterSelect({ jobs, value, onChange }: JobFilterSelectProps) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-foreground">{fa.employerApplicants.jobFilterLabel}</span>
      <select
        className="h-10 rounded-md border border-input bg-background px-3"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{fa.employerApplicants.jobFilterAll}</option>
        {jobs.map((job) => (
          <option key={job.id} value={job.id}>
            {job.title}
          </option>
        ))}
      </select>
    </label>
  )
}

type StatusFilterTabsProps = {
  value: string
  onChange: (status: string) => void
}

const STATUS_TABS = [
  { value: "", labelKey: "all" as const },
  { value: "applied", labelKey: "applied" as const },
  { value: "under_review", labelKey: "under_review" as const },
  { value: "accepted", labelKey: "accepted" as const },
  { value: "rejected", labelKey: "rejected" as const },
]

export function StatusFilterTabs({ value, onChange }: StatusFilterTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {STATUS_TABS.map((tab) => {
        const isActive = value === tab.value
        const label =
          tab.labelKey === "all"
            ? fa.employerApplicants.statusFilterAll
            : applicationStatusLabel(tab.labelKey)

        return (
          <Button
            key={tab.value || "all"}
            size="sm"
            type="button"
            variant={isActive ? "default" : "outline"}
            onClick={() => onChange(tab.value)}
          >
            {label}
          </Button>
        )
      })}
    </div>
  )
}
