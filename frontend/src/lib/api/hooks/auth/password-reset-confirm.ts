import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import type { PasswordResetConfirmValues } from "@/lib/validations/password-reset"

export type PasswordResetConfirmResponse = {
  detail: string
}

export async function confirmPasswordReset(values: PasswordResetConfirmValues) {
  const response = await apiClient.post<PasswordResetConfirmResponse>(
    "/auth/password-reset/confirm/",
    values
  )
  return response.data
}

export function usePasswordResetConfirmMutation() {
  return useMutation({
    mutationFn: confirmPasswordReset,
  })
}
