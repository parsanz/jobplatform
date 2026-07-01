import type { JobFilterFormValues } from "@/lib/validations/job-browse-filters"

export function buildJobsBrowseUrl(
  values: Pick<JobFilterFormValues, "q" | "location" | "skill_id">
): string {
  const params = new URLSearchParams()
  const q = values.q.trim()
  const location = values.location.trim()

  if (q) {
    params.set("q", q)
  }
  if (location) {
    params.set("location", location)
  }
  if (values.skill_id) {
    params.set("skill_id", values.skill_id)
  }

  const query = params.toString()
  return query ? `/jobs?${query}` : "/jobs"
}
