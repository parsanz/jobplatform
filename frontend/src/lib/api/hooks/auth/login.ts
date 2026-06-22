import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import type { LoginValues } from "@/lib/validations/login"

export type LoginResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
}

export async function login(values: LoginValues) {
  const response = await apiClient.post<LoginResponse>("/auth/login/", values)
  return response.data
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: login,
  })
}
