import { create } from "zustand"

export type ToastVariant = "default" | "success" | "destructive"

export type ToastAction = {
  label: string
  onClick: () => void
}

export type ToastOptions = {
  description?: string
  action?: ToastAction
}

export type ToastItem = {
  id: string
  message: string
  variant: ToastVariant
} & ToastOptions

type ToastState = {
  toasts: ToastItem[]
  pushToast: (message: string, variant?: ToastVariant, options?: ToastOptions) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  pushToast: (message, variant = "default", options) =>
    set(() => ({
      // iOS shows one banner at a time; the newest replaces the previous one
      toasts: [
        {
          id: crypto.randomUUID(),
          message,
          variant,
          ...options,
        },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}))

export function showToast(message: string, variant: ToastVariant = "default", options?: ToastOptions) {
  useToastStore.getState().pushToast(message, variant, options)
}
