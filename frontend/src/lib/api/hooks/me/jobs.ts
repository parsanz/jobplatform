import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { JobCreateResponse, JobCreateValues } from "@/lib/validations/job-create"
import type { EmployerJobSummary } from "@/lib/validations/employer-jobs"

export async function fetchMeJobs() {
  const response = await apiClient.get<EmployerJobSummary[]>("/me/jobs/")
  return response.data
}

export async function createMeJob(values: JobCreateValues) {
  const response = await apiClient.post<JobCreateResponse>("/me/jobs/", {
    ...values,
    employment_type: values.employment_type || undefined,
  })
  return response.data
}

export function useMeJobsQuery() {
  return useQuery({
    queryKey: queryKeys.me.jobs(),
    queryFn: fetchMeJobs,
  })
}

export function useCreateMeJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createMeJob,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.jobs() })
    },
  })
}
