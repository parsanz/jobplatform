import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { ApplicationDetail } from "@/lib/validations/applications"

export async function fetchMeApplication(applicationId: string) {
  const response = await apiClient.get<ApplicationDetail>(`/me/applications/${applicationId}/`)
  return response.data
}

export function useMeApplicationQuery(applicationId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.me.application(applicationId),
    queryFn: () => fetchMeApplication(applicationId),
    enabled: options?.enabled ?? Boolean(applicationId),
  })
}
