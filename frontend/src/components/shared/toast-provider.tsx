"use client"

import { Check, CircleAlert, Info } from "lucide-react"
import { Toast } from "radix-ui"

import { cn } from "@/lib/utils"
import { useToastStore, type ToastVariant } from "@/stores/toast-store"

type ToastProviderProps = {
  children: React.ReactNode
}

const iconByVariant: Record<ToastVariant, { icon: React.ReactNode; className: string }> = {
  success: { icon: <Check strokeWidth={3} />, className: "bg-ios-green" },
  destructive: { icon: <CircleAlert strokeWidth={2.6} />, className: "bg-ios-red" },
  default: { icon: <Info strokeWidth={2.6} />, className: "bg-ios-blue" },
}

/** Dark iOS banner that drops in from the top; swipe up to dismiss. */
export function ToastProvider({ children }: ToastProviderProps) {
  const toasts = useToastStore((state) => state.toasts)
  const removeToast = useToastStore((state) => state.removeToast)

  return (
    <Toast.Provider duration={4000} label="اعلان" swipeDirection="up">
      {children}
      {toasts.map((toast) => {
        const visual = iconByVariant[toast.variant]
        return (
          <Toast.Root
            className={cn(
              "pointer-events-auto flex w-full items-center justify-between gap-3 rounded-[20px] py-3 ps-4 pe-3.5",
              "bg-[rgb(28_28_30/0.94)] text-white shadow-[0_10px_30px_rgb(0_0_0/0.25)] backdrop-blur-xl",
              "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-6 data-[state=open]:duration-500",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-6",
              "data-[swipe=move]:translate-y-[var(--radix-toast-swipe-move-y)] data-[swipe=cancel]:translate-y-0 data-[swipe=cancel]:transition-transform",
              "data-[swipe=end]:animate-out data-[swipe=end]:fade-out-0 data-[swipe=end]:slide-out-to-top-6"
            )}
            key={toast.id}
            onOpenChange={(open) => {
              if (!open) removeToast(toast.id)
            }}
            open
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-6 shrink-0 items-center justify-center rounded-[9px] text-white [&_svg]:size-3.5",
                  visual.className
                )}
              >
                {visual.icon}
              </span>
              <div className="flex min-w-0 flex-col gap-px">
                <Toast.Title className="text-[14px] font-semibold">{toast.message}</Toast.Title>
                {toast.description ? (
                  <Toast.Description className="text-[12px] font-medium text-[#c7c7cc]">
                    {toast.description}
                  </Toast.Description>
                ) : null}
              </div>
            </div>
            {toast.action ? (
              <Toast.Action
                altText={toast.action.label}
                className="shrink-0 rounded-md text-[13px] font-semibold text-[#4da3ff] outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#4da3ff]/50"
                onClick={toast.action.onClick}
              >
                {toast.action.label}
              </Toast.Action>
            ) : (
              <Toast.Close
                aria-label="بستن"
                className="shrink-0 rounded-md px-1 text-[13px] font-semibold text-[#c7c7cc] outline-none hover:text-white"
              >
                بستن
              </Toast.Close>
            )}
          </Toast.Root>
        )
      })}
      <Toast.Viewport className="fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-[100] mx-auto flex w-[calc(100%-40px)] max-w-[360px] flex-col gap-2 outline-none" />
    </Toast.Provider>
  )
}
