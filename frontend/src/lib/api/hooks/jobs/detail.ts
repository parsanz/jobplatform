import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { PublicJobDetail } from "@/lib/validations/public-jobs"

export async function fetchJobDetail(jobId: string) {
  const response = await apiClient.get<PublicJobDetail>(`/jobs/${jobId}/`)
  return response.data
}

export function useJobDetail(jobId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(jobId),
    queryFn: () => fetchJobDetail(jobId),
    enabled: options?.enabled ?? Boolean(jobId),
  })
}
