"use client"

import { Trash2 } from "lucide-react"
import { Popover } from "radix-ui"

type ConfirmPopoverProps = {
  title: string
  description: string
  actionLabel: string
  onConfirm: () => void
  children: React.ReactNode
}

/** Small glass popover anchored to its trigger, used to confirm a destructive action. */
export function ConfirmPopover({ title, description, actionLabel, onConfirm, children }: ConfirmPopoverProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-[60] w-[300px] max-w-[calc(100vw-32px)] origin-[var(--radix-popover-content-transform-origin)] overflow-hidden rounded-[28px] bg-white/85 shadow-[0_12px_36px_rgb(0_0_0/0.14),0_1px_1.5px_rgb(0_0_0/0.06)] backdrop-blur-xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
          collisionPadding={16}
          side="top"
          sideOffset={10}
        >
          <div className="flex flex-col gap-1 px-[18px] pt-4 pb-3.5">
            <p className="text-[15px] font-semibold text-label">{title}</p>
            <p className="text-[13px] leading-[19px] font-normal text-label-tertiary">{description}</p>
          </div>
          <div aria-hidden="true" className="mx-3 h-px bg-[rgb(60_60_67/0.12)]" />
          <Popover.Close asChild>
            <button
              className="flex w-full items-center justify-between px-[18px] pt-3.5 pb-4 text-[17px] font-medium text-ios-red outline-none hover:bg-ios-red/[0.04] focus-visible:bg-ios-red/[0.06]"
              onClick={onConfirm}
              type="button"
            >
              {actionLabel}
              <Trash2 aria-hidden="true" className="size-5" strokeWidth={2} />
            </button>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
