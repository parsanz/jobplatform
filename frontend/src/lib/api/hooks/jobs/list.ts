import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { JobBrowseFilters, PaginatedJobsResponse } from "@/lib/validations/public-jobs"

export type JobsListParams = JobBrowseFilters & {
  page_size?: number
}

export async function fetchJobs(params: JobsListParams) {
  const response = await apiClient.get<PaginatedJobsResponse>("/jobs/", {
    params: {
      q: params.q,
      location: params.location,
      skill_id: params.skill_id,
      company_id: params.company_id,
      page: params.page ?? 1,
      page_size: params.page_size,
    },
  })
  return response.data
}

export function useJobsList(params: JobsListParams) {
  return useQuery({
    queryKey: queryKeys.jobs.list(params),
    queryFn: () => fetchJobs(params),
  })
}
