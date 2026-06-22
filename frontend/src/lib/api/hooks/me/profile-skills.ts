import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

export type UpdateMeProfileSkillsPayload = {
  skill_ids: string[]
}

export async function updateMeProfileSkills(payload: UpdateMeProfileSkillsPayload) {
  const response = await apiClient.put<SeekerProfile>("/me/profile/skills/", payload)
  return response.data
}

export function useUpdateMeProfileSkillsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateMeProfileSkills,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me.profile(), data)
    },
  })
}
