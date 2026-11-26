"use client"

import { AlertDialog } from "radix-ui"

import { IosButton } from "@/components/ios/ios-button"
import { cn } from "@/lib/utils"

type IosAlertProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  /**
   * Destructive alerts make the safe choice the prominent blue button and show the
   * destructive action in red, as in the Figma "turn off open-to-work" alert.
   */
  destructive?: boolean
}

export function IosAlert({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  destructive = false,
}: IosAlertProps) {
  return (
    <AlertDialog.Root onOpenChange={onOpenChange} open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/25 data-[state=closed]:animate-dim-out data-[state=open]:animate-dim-in" />
        <AlertDialog.Content
          className={cn(
            "fixed inset-0 z-50 m-auto h-fit w-[300px] max-w-[calc(100vw-32px)] rounded-[36px] px-[22px] pt-[22px] pb-5 outline-none",
            "bg-white/90 shadow-[0_12px_36px_rgb(0_0_0/0.14),0_1px_1.5px_rgb(0_0_0/0.06)] backdrop-blur-xl",
            "data-[state=open]:animate-alert-in data-[state=closed]:animate-alert-out"
          )}
        >
          <AlertDialog.Title className="text-[18px] font-semibold text-label">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-1.5 text-[14px] leading-[21px] font-normal text-label-secondary">
            {description}
          </AlertDialog.Description>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {destructive ? (
              <>
                <AlertDialog.Cancel asChild>
                  <IosButton size="alert" variant="primary">
                    {cancelLabel}
                  </IosButton>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <IosButton onClick={onConfirm} size="alert" variant="destructive">
                    {confirmLabel}
                  </IosButton>
                </AlertDialog.Action>
              </>
            ) : (
              <>
                <AlertDialog.Action asChild>
                  <IosButton onClick={onConfirm} size="alert" variant="primary">
                    {confirmLabel}
                  </IosButton>
                </AlertDialog.Action>
                <AlertDialog.Cancel asChild>
                  <IosButton size="alert" variant="gray">
                    {cancelLabel}
                  </IosButton>
                </AlertDialog.Cancel>
              </>
            )}
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
