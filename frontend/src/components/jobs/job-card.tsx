import Link from "next/link"

import { Card, CardContent } from "@/components/ui/card"
import { formatEmploymentType } from "@/lib/jobs/format"
import { isRecentlyPublished } from "@/lib/jobs/badges"
import { fa } from "@/lib/i18n/fa"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

type JobCardProps = {
  job: PublicJobCard
}

export function JobCard({ job }: JobCardProps) {
  const employmentLabel = formatEmploymentType(job.employment_type)
  const visibleSkills = job.skills.slice(0, 3)
  const hiddenSkillCount = Math.max(job.skills.length - visibleSkills.length, 0)
  const isNew = isRecentlyPublished(job.published_at)

  return (
    <Link className="group block h-full" href={`/jobs/${job.id}`}>
      <Card className="h-full border-primary/10 transition-shadow group-hover:shadow-lg group-hover:shadow-primary/10">
        <CardContent className="flex h-full flex-col gap-3 p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-primary group-hover:text-accent">
                {job.title}
              </h2>
              {isNew ? (
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
                  {fa.jobs.newBadge}
                </span>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">{job.company_name}</p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {job.location ? <span>{job.location}</span> : null}
            {employmentLabel ? (
              <span className="rounded-full bg-highlight px-2.5 py-0.5 text-primary">
                {employmentLabel}
              </span>
            ) : null}
          </div>

          {visibleSkills.length > 0 ? (
            <div className="mt-auto flex flex-wrap gap-2">
              {visibleSkills.map((skill) => (
                <span
                  key={skill.id}
                  className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {skill.name_fa}
                </span>
              ))}
              {hiddenSkillCount > 0 ? (
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {fa.jobs.moreSkills(hiddenSkillCount)}
                </span>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  )
}
