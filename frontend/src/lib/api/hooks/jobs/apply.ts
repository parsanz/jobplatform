import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { ApplicationSummary } from "@/lib/validations/applications"

export async function applyToJob(jobId: string) {
  const response = await apiClient.post<ApplicationSummary>(`/jobs/${jobId}/apply/`)
  return response.data
}

export function useApplyToJobMutation(jobId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => applyToJob(jobId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.applications() })
    },
  })
}
