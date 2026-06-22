import { useMutation } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"

export async function downloadApplicationResume(applicationId: string) {
  const response = await apiClient.get<Blob>(`/me/applications/${applicationId}/resume/`, {
    responseType: "blob",
  })
  return response.data
}

export function useDownloadApplicationResumeMutation() {
  return useMutation({
    mutationFn: downloadApplicationResume,
  })
}
