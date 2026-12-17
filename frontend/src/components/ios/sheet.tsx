"use client"

import { useRef } from "react"
import { X } from "lucide-react"
import { Dialog } from "radix-ui"

import { cn } from "@/lib/utils"

type SheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Small second line under the title inside the toolbar, e.g. "مرحله‌ی ۱ از ۲". */
  subtitle?: string
  /** Shown under the toolbar; also used as the accessible description. */
  description?: string
  /** Trailing toolbar action, e.g. a blue confirm button. */
  trailing?: React.ReactNode
  children: React.ReactNode
  className?: string
  /** "grouped" = light gray surface for forms made of white cards. */
  tone?: "material" | "grouped"
  /** Sticky area under the scrolling content (e.g. a primary button). */
  footer?: React.ReactNode
  /** Where the round close button sits: "start" (default), "end", or "none" (e.g. a back button replaces it). */
  closeSide?: "start" | "end" | "none"
  /** Start-side toolbar slot, used when the close button isn't there (e.g. a back button). */
  leading?: React.ReactNode
  /** Keep the title for screen readers only, when the content carries its own heading. */
  hideTitle?: boolean
}

const DISMISS_DISTANCE = 120
const DISMISS_VELOCITY = 0.65

/**
 * iOS-style sheet: slides up from the bottom on phones (drag the top area down to dismiss)
 * and becomes a centred floating panel on wider screens.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  subtitle,
  description,
  trailing,
  children,
  className,
  tone = "material",
  footer,
  closeSide = "start",
  leading,
  hideTitle = false,
}: SheetProps) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startY: number; lastY: number; lastT: number; velocity: number } | null>(null)

  const setOffset = (offset: number, animate: boolean) => {
    const surface = surfaceRef.current
    if (!surface) return
    surface.style.transition = animate ? "transform 420ms var(--ease-ios)" : "none"
    surface.style.transform = offset ? `translate3d(0, ${offset}px, 0)` : ""
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(min-width: 768px)").matches) return
    if ((event.target as HTMLElement).closest("button, a, input, textarea, [role=switch]")) return
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      lastT: event.timeStamp,
      velocity: 0,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    const delta = event.clientY - state.startY
    // resist upward pulls, follow the finger downward
    const offset = delta < 0 ? delta / 8 : delta
    const dt = Math.max(1, event.timeStamp - state.lastT)
    state.velocity = (event.clientY - state.lastY) / dt
    state.lastY = event.clientY
    state.lastT = event.timeStamp
    setOffset(offset, false)
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    drag.current = null
    const delta = event.clientY - state.startY
    if (delta > DISMISS_DISTANCE || (delta > 24 && state.velocity > DISMISS_VELOCITY)) {
      // keep the dragged offset; the closing animation continues from there
      onOpenChange(false)
      return
    }
    setOffset(0, true)
  }

  const closeButton = (
    <Dialog.Close asChild>
      <button
        aria-label="بستن"
        className="ios-press ios-glass inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/70 text-label shadow-ios-raised outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-ios-blue/25"
        type="button"
      >
        <X aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
      </button>
    </Dialog.Close>
  )

  return (
    <Dialog.Root
      onOpenChange={(next) => {
        if (next) setOffset(0, false)
        onOpenChange(next)
      }}
      open={open}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/25 data-[state=closed]:animate-dim-out data-[state=open]:animate-dim-in" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-2 bottom-2 z-50 outline-none",
            "data-[state=open]:animate-sheet-in data-[state=closed]:animate-sheet-out",
            "md:inset-0 md:m-auto md:h-fit md:w-[440px]",
            "md:data-[state=open]:animate-modal-in md:data-[state=closed]:animate-modal-out"
          )}
          onAnimationEnd={(event) => {
            if (event.currentTarget.dataset.state === "closed") setOffset(0, false)
          }}
        >
          <div
            className={cn(
              "flex max-h-[calc(100dvh-24px)] flex-col overflow-hidden rounded-[40px] shadow-[0_10px_40px_rgb(0_0_0/0.16)] md:max-h-[85vh] md:rounded-[32px]",
              tone === "material" ? "ios-material" : "bg-[#f2f2f7]/[0.97] backdrop-blur-2xl",
              className
            )}
            ref={surfaceRef}
          >
            <div
              className="shrink-0 touch-none px-3 pt-2 md:cursor-auto"
              onPointerCancel={handlePointerUp}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
              <div aria-hidden="true" className="mx-auto h-[5px] w-9 rounded-full bg-[#d1d1d6] md:hidden" />
              <div className="mt-[18px] flex items-center justify-between gap-3 md:mt-3">
                {closeSide === "start" ? (
                  closeButton
                ) : (
                  <div className="flex size-11 shrink-0 items-center justify-center">{leading}</div>
                )}
                <div className="flex min-w-0 flex-col items-center">
                  <Dialog.Title
                    className={cn("truncate text-center text-[17px] font-semibold text-label", hideTitle && "sr-only")}
                  >
                    {title}
                  </Dialog.Title>
                  {subtitle ? <p className="text-[11px] leading-[17px] font-normal text-label-quaternary">{subtitle}</p> : null}
                </div>
                {closeSide === "end" ? (
                  closeButton
                ) : (
                  <div className="flex size-11 shrink-0 items-center justify-center">{trailing}</div>
                )}
              </div>
              {description ? (
                <Dialog.Description className="mt-[18px] text-center text-[13px] font-normal text-label-tertiary">
                  {description}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-[18px]",
                footer ? "pb-4" : "pb-[max(26px,env(safe-area-inset-bottom))]"
              )}
            >
              {children}
            </div>
            {footer ? <div className="shrink-0 px-3 pt-2 pb-[max(22px,env(safe-area-inset-bottom))]">{footer}</div> : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Round blue ✓ used as the confirming toolbar action of a sheet. */
export function SheetConfirmButton({
  label,
  disabled,
  loading,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  loading?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      aria-busy={loading}
      aria-label={label}
      className={cn(
        "ios-press inline-flex size-11 items-center justify-center rounded-full bg-ios-blue text-white outline-none",
        "focus-visible:ring-4 focus-visible:ring-ios-blue/30 disabled:bg-hairline disabled:text-label-faint disabled:shadow-none"
      )}
      disabled={disabled || loading}
      onClick={onClick}
      title={label}
      type="button"
    >
      {loading ? <Spinner className="size-5 text-white" /> : children}
    </button>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("animate-spin", className)} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
    </svg>
  )
}
