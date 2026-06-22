import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { SeekerProfile, SeekerProfileValues } from "@/lib/validations/seeker-profile"

export async function fetchMeProfile() {
  const response = await apiClient.get<SeekerProfile>("/me/profile/")
  return response.data
}

export async function updateMeProfile(values: SeekerProfileValues) {
  const response = await apiClient.patch<SeekerProfile>("/me/profile/", values)
  return response.data
}

export function useMeProfileQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.me.profile(),
    queryFn: fetchMeProfile,
    enabled: options?.enabled ?? true,
  })
}

export function useUpdateMeProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateMeProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me.profile(), data)
    },
  })
}
