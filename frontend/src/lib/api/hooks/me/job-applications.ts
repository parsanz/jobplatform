import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { JobApplicationsFilters } from "@/lib/api/query-keys"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export async function fetchMeJobApplications(jobId: string, filters?: JobApplicationsFilters) {
  const params = new URLSearchParams()
  if (filters?.status) {
    params.set("status", filters.status)
  }
  const query = params.toString()
  const response = await apiClient.get<EmployerApplicationSummary[]>(
    query ? `/me/jobs/${jobId}/applications/?${query}` : `/me/jobs/${jobId}/applications/`
  )
  return response.data
}

export function useMeJobApplicationsQuery(
  jobId: string,
  filters?: JobApplicationsFilters,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.me.jobApplications(jobId, filters),
    queryFn: () => fetchMeJobApplications(jobId, filters),
    enabled: options?.enabled ?? Boolean(jobId),
  })
}
