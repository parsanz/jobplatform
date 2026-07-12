import { fa } from "@/lib/i18n/fa"
import type { ApplicationStatus } from "@/lib/validations/applications"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

export type ProfileCompletenessIssue = {
  id: string
  label: string
  href: string
}

export function getProfileCompletenessIssues(
  profile: SeekerProfile | null
): ProfileCompletenessIssue[] {
  if (!profile) {
    return []
  }

  const issues: ProfileCompletenessIssue[] = []

  if (!profile.full_name.trim()) {
    issues.push({
      id: "full_name",
      label: fa.apply.checklist.fullName,
      href: "/seeker/profile",
    })
  }

  if (profile.skills.length === 0) {
    issues.push({
      id: "skills",
      label: fa.apply.checklist.skills,
      href: "/seeker/profile",
    })
  }

  if (!profile.resume) {
    issues.push({
      id: "resume",
      label: fa.apply.checklist.resume,
      href: "/seeker/profile",
    })
  }

  return issues
}

export function isProfileComplete(profile: SeekerProfile | null): boolean {
  return getProfileCompletenessIssues(profile).length === 0
}

const PROFILE_COMPLETENESS_ITEMS = 3

export function getProfileCompletenessPercent(profile: SeekerProfile | null): number {
  if (!profile) {
    return 0
  }

  const completed = PROFILE_COMPLETENESS_ITEMS - getProfileCompletenessIssues(profile).length
  return Math.round((completed / PROFILE_COMPLETENESS_ITEMS) * 100)
}

export function applicationStatusLabel(status: ApplicationStatus): string {
  return fa.applicationStatus[status]
}
