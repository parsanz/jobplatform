import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { ApplicationStatus } from "@/lib/validations/applications"
import type { EmployerApplicationSummary } from "@/lib/validations/employer-applications"

export type UpdateApplicationStatusPayload = {
  status: ApplicationStatus
}

export async function updateApplicationStatus(
  applicationId: string,
  payload: UpdateApplicationStatusPayload
) {
  const response = await apiClient.patch<EmployerApplicationSummary>(
    `/me/applications/${applicationId}/status/`,
    payload
  )
  return response.data
}

export function useUpdateApplicationStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      applicationId,
      status,
    }: {
      applicationId: string
      status: ApplicationStatus
    }) => updateApplicationStatus(applicationId, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.applications() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.all })
    },
  })
}
