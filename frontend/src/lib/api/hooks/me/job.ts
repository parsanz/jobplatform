import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { JobCreateResponse, JobCreateValues, JobResponse } from "@/lib/validations/job-create"

export type UpdateMeJobPayload = Partial<JobCreateValues> & {
  status?: "open" | "closed"
}

export async function fetchMeJob(jobId: string) {
  const response = await apiClient.get<JobResponse>(`/me/jobs/${jobId}/`)
  return response.data
}

export async function updateMeJob(jobId: string, payload: UpdateMeJobPayload) {
  const response = await apiClient.patch<JobCreateResponse>(`/me/jobs/${jobId}/`, {
    ...payload,
    employment_type: payload.employment_type || undefined,
  })
  return response.data
}

export function useMeJobQuery(jobId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.me.job(jobId),
    queryFn: () => fetchMeJob(jobId),
    enabled: options?.enabled ?? Boolean(jobId),
  })
}

export function useUpdateMeJobMutation(jobId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateMeJobPayload) => updateMeJob(jobId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me.job(jobId), data)
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.jobs() })
    },
  })
}

export function useCloseMeJobMutation(jobId: string) {
  return useUpdateMeJobMutation(jobId)
}
