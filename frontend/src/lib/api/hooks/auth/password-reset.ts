import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import type { PasswordResetRequestValues } from "@/lib/validations/password-reset"

export type PasswordResetRequestResponse = {
  detail: string
}

export async function requestPasswordReset(values: PasswordResetRequestValues) {
  const response = await apiClient.post<PasswordResetRequestResponse>(
    "/auth/password-reset/",
    values
  )
  return response.data
}

export function usePasswordResetRequestMutation() {
  return useMutation({
    mutationFn: requestPasswordReset,
  })
}
