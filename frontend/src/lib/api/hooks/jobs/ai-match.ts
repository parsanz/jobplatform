import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"

export type AiJobMatchResponse = {
  summary: string
  bullets: string[]
  matched_skills?: string[]
  provider: string
  cached: boolean
}

export async function fetchAiJobMatch(jobId: string) {
  const response = await apiClient.post<AiJobMatchResponse>(`/jobs/${jobId}/ai-match/`)
  return response.data
}

export function useAiJobMatchMutation(jobId: string) {
  return useMutation({
    mutationFn: () => fetchAiJobMatch(jobId),
  })
}
