import type { PublicJobCard } from "@/lib/validations/public-jobs"

export type JobSortOption = "relevant" | "newest" | "oldest"

export function sortJobs(jobs: PublicJobCard[], sort: JobSortOption): PublicJobCard[] {
  if (sort === "relevant") {
    return jobs
  }

  const copy = [...jobs]

  copy.sort((left, right) => {
    const leftTime = left.published_at ? new Date(left.published_at).getTime() : 0
    const rightTime = right.published_at ? new Date(right.published_at).getTime() : 0
    return sort === "newest" ? rightTime - leftTime : leftTime - rightTime
  })

  return copy
}

export function scoreJobBySkills(job: PublicJobCard, profileSkillIds: Set<string>): number {
  if (profileSkillIds.size === 0) {
    return 0
  }

  return job.skills.filter((skill) => profileSkillIds.has(skill.id)).length
}

export function rankJobsBySkills(
  jobs: PublicJobCard[],
  profileSkillIds: Set<string>
): Array<PublicJobCard & { matchScore: number }> {
  return jobs
    .map((job) => ({
      ...job,
      matchScore: scoreJobBySkills(job, profileSkillIds),
    }))
    .filter((job) => job.matchScore > 0)
    .sort((left, right) => {
      if (right.matchScore !== left.matchScore) {
        return right.matchScore - left.matchScore
      }

      const leftTime = left.published_at ? new Date(left.published_at).getTime() : 0
      const rightTime = right.published_at ? new Date(right.published_at).getTime() : 0
      return rightTime - leftTime
    })
}
