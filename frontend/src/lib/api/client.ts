import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"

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

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

type RefreshResponse = {
  access: string
  refresh?: string
}

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
})

let refreshPromise: Promise<string | null> | null = null

function shouldAttemptRefresh(url: string | undefined): boolean {
  if (!url) {
    return true
  }
  return !url.includes("/auth/token/refresh/") && !url.includes("/auth/login/")
}

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, updateTokens, clearSession } = useAuthStore.getState()

  if (!refreshToken) {
    clearSession()
    return null
  }

  try {
    const response = await axios.post<RefreshResponse>(
      `${baseURL}/auth/token/refresh/`,
      { refresh: refreshToken },
      { headers: { "Content-Type": "application/json" } }
    )
    const access = response.data.access
    const refresh = response.data.refresh ?? refreshToken
    updateTokens({ access, refresh })
    return access
  } catch {
    clearSession()
    return null
  }
}

apiClient.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"]
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      !shouldAttemptRefresh(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null
      })
    }

    const newAccess = await refreshPromise
    if (!newAccess) {
      return Promise.reject(error)
    }

    originalRequest.headers.Authorization = `Bearer ${newAccess}`
    return apiClient(originalRequest)
  }
)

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
