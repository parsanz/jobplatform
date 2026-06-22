import type { ApplicationStatus } from "@/lib/validations/applications"

const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  applied: ["applied", "under_review", "rejected"],
  under_review: ["under_review", "accepted", "rejected"],
  accepted: ["accepted"],
  rejected: ["rejected"],
}

export function getSelectableStatuses(currentStatus: ApplicationStatus): ApplicationStatus[] {
  return ALLOWED_TRANSITIONS[currentStatus]
}

export function isTerminalStatus(status: ApplicationStatus): boolean {
  return status === "accepted" || status === "rejected"
}

export function formatApplicantSkills(
  skills: Array<{ name_fa: string; name_en: string }>,
  limit = 3
): string {
  if (skills.length === 0) {
    return ""
  }
  const labels = skills.slice(0, limit).map((skill) => skill.name_fa || skill.name_en)
  const suffix = skills.length > limit ? "…" : ""
  return `${labels.join("، ")}${suffix}`
}
