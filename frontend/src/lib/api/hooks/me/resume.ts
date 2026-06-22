import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

export async function uploadMeResume(formData: FormData) {
  const response = await apiClient.post<SeekerProfile>("/me/resume/", formData)
  return response.data
}

export async function downloadMeResume() {
  const response = await apiClient.get<Blob>("/me/resume/download/", {
    responseType: "blob",
  })
  return response.data
}

export function useUploadMeResumeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadMeResume,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me.profile(), data)
    },
  })
}

export function useDownloadMeResumeMutation() {
  return useMutation({
    mutationFn: downloadMeResume,
  })
}
