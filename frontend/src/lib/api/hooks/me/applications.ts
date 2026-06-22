import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { EmployerApplicationsFilters } from "@/lib/api/query-keys"
import type { ApplicationSummary } from "@/lib/validations/applications"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export async function fetchMeApplications(filters?: EmployerApplicationsFilters) {
  const params = new URLSearchParams()
  if (filters?.job_id) {
    params.set("job_id", filters.job_id)
  }
  if (filters?.status) {
    params.set("status", filters.status)
  }
  const query = params.toString()
  const response = await apiClient.get<ApplicationSummary[] | EmployerApplicationSummary[]>(
    query ? `/me/applications/?${query}` : "/me/applications/"
  )
  return response.data
}

export function useMeApplicationsQuery(
  filters?: EmployerApplicationsFilters,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.me.applications(filters),
    queryFn: () => fetchMeApplications(filters),
    enabled: options?.enabled ?? true,
  })
}
