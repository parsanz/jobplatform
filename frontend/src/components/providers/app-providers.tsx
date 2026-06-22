"use client"

import { QueryProvider } from "@/components/providers/query-provider"
import { ToastProvider } from "@/components/shared/toast-provider"

type AppProvidersProps = {
  children: React.ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <ToastProvider>{children}</ToastProvider>
    </QueryProvider>
  )
}
