import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { SkillsListParams, SkillsResponse } from "@/lib/validations/skills"

export async function fetchSkills(params?: SkillsListParams) {
  const response = await apiClient.get<SkillsResponse>("/skills/", {
    params: {
      page_size: params?.page_size ?? 100,
      q: params?.q,
    },
  })
  return response.data
}

export function useSkillsList(params?: SkillsListParams) {
  return useQuery({
    queryKey: queryKeys.skills.list(params),
    queryFn: () => fetchSkills(params),
  })
}
