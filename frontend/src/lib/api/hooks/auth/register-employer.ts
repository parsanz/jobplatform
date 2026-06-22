import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import type { EmployerRegisterValues } from "@/lib/validations/employer-register"

export type EmployerRegisterResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
  company: {
    name: string
  }
}

export async function registerEmployer(values: EmployerRegisterValues) {
  const response = await apiClient.post<EmployerRegisterResponse>(
    "/auth/register/employer/",
    values
  )
  return response.data
}

export function useRegisterEmployerMutation() {
  return useMutation({
    mutationFn: registerEmployer,
  })
}
