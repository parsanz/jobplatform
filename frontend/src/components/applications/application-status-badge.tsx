import { applicationStatusLabel } from "@/lib/applications/helpers"
import type { ApplicationStatus } from "@/lib/validations/applications"
import { cn } from "@/lib/utils"

type ApplicationStatusBadgeProps = {
  status: ApplicationStatus
  className?: string
}

const statusStyles: Record<ApplicationStatus, string> = {
  applied: "bg-primary/10 text-primary",
  under_review: "bg-accent/15 text-accent",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
}

export function ApplicationStatusBadge({ status, className }: ApplicationStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusStyles[status],
        className
      )}
    >
      {applicationStatusLabel(status)}
    </span>
  )
}
