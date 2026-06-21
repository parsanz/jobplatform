import { create } from "zustand"

export type ToastVariant = "default" | "destructive"

export type ToastItem = {
  id: string
  message: string
  variant: ToastVariant
}

type ToastState = {
  toasts: ToastItem[]
  pushToast: (message: string, variant?: ToastVariant) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  pushToast: (message, variant = "default") =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id: crypto.randomUUID(),
          message,
          variant,
        },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}))

export function showToast(message: string, variant: ToastVariant = "default") {
  useToastStore.getState().pushToast(message, variant)
}
