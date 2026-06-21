"use client"

import { Toast } from "radix-ui"

import { cn } from "@/lib/utils"
import { useToastStore } from "@/stores/toast-store"

type ToastProviderProps = {
  children: React.ReactNode
}

export function ToastProvider({ children }: ToastProviderProps) {
  const toasts = useToastStore((state) => state.toasts)
  const removeToast = useToastStore((state) => state.removeToast)

  return (
    <Toast.Provider duration={5000} swipeDirection="left">
      {children}
      {toasts.map((toast) => (
        <Toast.Root
          key={toast.id}
          open
          className={cn(
            "pointer-events-auto relative flex w-full max-w-sm items-center justify-between gap-3 overflow-hidden rounded-lg border px-4 py-3 shadow-lg",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-left-full data-[state=open]:slide-in-from-left-full",
            toast.variant === "destructive"
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-primary/20 bg-card text-foreground",
          )}
          onOpenChange={(open) => {
            if (!open) {
              removeToast(toast.id)
            }
          }}
        >
          <Toast.Title className="text-sm font-medium">{toast.message}</Toast.Title>
          <Toast.Close
            aria-label="بستن"
            className="rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            ×
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport
        aria-live="polite"
        className="fixed bottom-4 start-4 z-[100] flex max-h-screen w-full max-w-sm flex-col gap-2 outline-none"
      />
    </Toast.Provider>
  )
}
