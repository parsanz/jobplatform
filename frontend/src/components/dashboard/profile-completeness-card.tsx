import Link from "next/link"

import { ProfileCompletenessChecklist } from "@/components/applications/profile-completeness-checklist"
import { Button } from "@/components/ui/button"
import {
  getProfileCompletenessIssues,
  getProfileCompletenessPercent,
  isProfileComplete,
} from "@/lib/applications/helpers"
import { fa } from "@/lib/i18n/fa"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

type ProfileCompletenessCardProps = {
  profile: SeekerProfile | null
}

export function ProfileCompletenessCard({ profile }: ProfileCompletenessCardProps) {
  const percent = getProfileCompletenessPercent(profile)
  const issues = getProfileCompletenessIssues(profile)
  const complete = isProfileComplete(profile)

  return (
    <section className="surface-card flex flex-col gap-5 p-6 md:flex-row md:items-center">
      <div className="flex shrink-0 flex-col items-center gap-2">
        <div
          aria-label={fa.seekerDashboard.completenessLabel(percent)}
          className="relative flex size-24 items-center justify-center rounded-full"
          role="img"
          style={{
            background: `conic-gradient(var(--primary) ${percent * 3.6}deg, var(--highlight) 0deg)`,
          }}
        >
          <div className="flex size-[5.5rem] items-center justify-center rounded-full bg-card text-lg font-bold text-primary">
            {percent.toLocaleString("fa-IR")}٪
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{fa.seekerDashboard.profileTitle}</p>
      </div>

      <div className="min-w-0 flex-1 space-y-4">
        <p className="text-sm text-muted-foreground">
          {complete ? fa.seekerDashboard.profileComplete : fa.seekerDashboard.profileIncomplete}
        </p>
        {!complete && issues.length > 0 ? <ProfileCompletenessChecklist issues={issues} /> : null}
        <Button asChild className="w-fit">
          <Link href="/seeker/profile">{fa.seekerDashboard.profileCta}</Link>
        </Button>
      </div>
    </section>
  )
}
