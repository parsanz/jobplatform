import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

export type UploadResumeOptions = {
  onProgress?: (fraction: number) => void
  signal?: AbortSignal
}

export async function uploadMeResume(formData: FormData, options: UploadResumeOptions = {}) {
  const response = await apiClient.post<SeekerProfile>("/me/resume/", formData, {
    // The client defaults to JSON; multipart lets the browser add the boundary for the file.
    headers: { "Content-Type": "multipart/form-data" },
    signal: options.signal,
    onUploadProgress: (event) => {
      if (event.total) options.onProgress?.(event.loaded / event.total)
    },
  })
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
    mutationFn: (formData: FormData) => uploadMeResume(formData),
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
