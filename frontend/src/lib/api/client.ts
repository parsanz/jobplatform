import axios from "axios"

import { useAuthStore } from "@/stores/auth-store"

export type ApiErrorItem = {
  field: string
  message: string
  code: string
}

export type ApiErrorResponse = {
  type: string
  errors: ApiErrorItem[]
}

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
})

apiClient.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

export function mapApiErrorsToForm(errors: ApiErrorItem[]): Record<string, string> {
  const mapped: Record<string, string> = {}

  for (const error of errors) {
    const existing = mapped[error.field]
    mapped[error.field] = existing ? `${existing} ${error.message}` : error.message
  }

  return mapped
}

export function isApiErrorResponse(data: unknown): data is ApiErrorResponse {
  return (
    typeof data === "object" &&
    data !== null &&
    "type" in data &&
    "errors" in data &&
    Array.isArray((data as ApiErrorResponse).errors)
  )
}
