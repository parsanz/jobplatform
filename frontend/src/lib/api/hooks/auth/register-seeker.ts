import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import type { SeekerRegisterValues } from "@/lib/validations/seeker-register"

export type SeekerRegisterResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
  profile: {
    full_name: string
  }
}

export async function registerSeeker(values: SeekerRegisterValues) {
  const response = await apiClient.post<SeekerRegisterResponse>("/auth/register/seeker/", values)
  return response.data
}

export function useRegisterSeekerMutation() {
  return useMutation({
    mutationFn: registerSeeker,
  })
}
