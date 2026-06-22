import type { JobSkillSummary } from "@/lib/validations/public-jobs"

type JobSkillsBadgesProps = {
  skills: JobSkillSummary[]
}

export function JobSkillsBadges({ skills }: JobSkillsBadgesProps) {
  if (skills.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill.id}
          className="rounded-full bg-highlight px-3 py-1 text-xs font-medium text-primary"
        >
          {skill.name_fa}
        </span>
      ))}
    </div>
  )
}
