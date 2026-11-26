"use client"

import { forwardRef, useId } from "react"
import { Check, ChevronLeft, CircleAlert } from "lucide-react"

import { IosSwitch } from "@/components/ios/ios-switch"
import { cn } from "@/lib/utils"

/** Group title + white card + optional footnote, as in iOS Settings forms. */
export function FormGroup({
  title,
  aside,
  footer,
  children,
  className,
  cardClassName,
}: {
  title?: string
  aside?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
  cardClassName?: string
}) {
  return (
    <div className={cn("flex flex-col gap-[7px]", className)}>
      {title || aside ? (
        <div className="flex items-center justify-between px-1">
          {title ? <p className="text-[13px] font-normal text-label-tertiary">{title}</p> : <span />}
          {aside}
        </div>
      ) : null}
      <div className={cn("overflow-hidden rounded-2xl bg-white px-4 py-0.5 shadow-ios-card", cardClassName)}>
        {children}
      </div>
      {footer ? <p className="px-1 text-[11px] leading-[18px] font-normal text-label-quaternary">{footer}</p> : null}
    </div>
  )
}

/** Thin separator between rows inside a FormGroup. */
export function FormDivider() {
  return <div aria-hidden="true" className="h-px bg-separator" />
}

type TextFieldProps = React.ComponentProps<"input"> & {
  label: string
  error?: string
  trailing?: React.ReactNode
}

/** Stacked label above a borderless input; red label + underline on error. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, trailing, className, id, ...props },
  ref
) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className="flex flex-col gap-1 py-[11px]">
      <label
        className={cn("text-[12px] font-medium transition-colors", error ? "text-ios-red" : "text-label-quaternary")}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          aria-describedby={error ? `${inputId}-error` : undefined}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-7 min-w-0 flex-1 bg-transparent text-[16px] font-normal text-label caret-ios-blue outline-none placeholder:text-[#c7c7cc]",
            className
          )}
          id={inputId}
          ref={ref}
          {...props}
        />
        {trailing}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "h-[1.5px] origin-right rounded-full bg-ios-red transition-transform duration-300 ease-ios",
          error ? "scale-x-100" : "scale-x-0"
        )}
      />
      {error ? (
        <p className="flex items-center gap-[5px] text-[12px] font-medium text-ios-red" id={`${inputId}-error`} role="alert">
          <CircleAlert aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
          {error}
        </p>
      ) : null}
    </div>
  )
})

type TextAreaFieldProps = React.ComponentProps<"textarea"> & {
  label?: string
  maxLength: number
  valueLength: number
  action?: React.ReactNode
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  { label, maxLength, valueLength, action, className, id, ...props },
  ref
) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className="flex flex-col gap-2 py-3">
      {label ? (
        <label className="text-[12px] font-normal text-label-quaternary" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <textarea
        className={cn(
          "block max-h-[40dvh] min-h-[96px] w-full resize-none bg-transparent text-[15px] leading-6 font-normal text-label caret-ios-blue outline-none [field-sizing:content] placeholder:text-[#c7c7cc]",
          className
        )}
        id={inputId}
        maxLength={maxLength}
        ref={ref}
        {...props}
      />
      <div className="flex items-center justify-between">
        {action ?? <span />}
        <span className={cn("text-[12px] font-normal", valueLength > maxLength * 0.9 ? "text-ios-red" : "text-label-faint")}>
          {valueLength.toLocaleString("fa-IR")} / {maxLength.toLocaleString("fa-IR")}
        </span>
      </div>
    </div>
  )
})

export function ToggleRow({
  title,
  subtitle,
  checked,
  onCheckedChange,
  icon,
}: {
  title: string
  subtitle?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  icon?: React.ReactNode
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-3 py-[11px]">
      <div className="flex min-w-0 flex-col gap-0.5">
        <label className="flex items-center gap-[5px] text-[15px] font-normal text-label" htmlFor={id}>
          {title}
          {icon}
        </label>
        {subtitle ? <p className="text-[12px] font-normal text-label-quaternary">{subtitle}</p> : null}
      </div>
      <IosSwitch checked={checked} id={id} onCheckedChange={onCheckedChange} />
    </div>
  )
}

/** Title on the start side, a tinted value + chevron on the end side. */
export function ValueRow({
  title,
  value,
  placeholder,
  onClick,
  disabled,
  expanded,
}: {
  title: string
  value?: string
  placeholder?: string
  onClick: () => void
  disabled?: boolean
  expanded?: boolean
}) {
  return (
    <button
      aria-expanded={expanded}
      className="relative flex w-full items-center justify-between gap-3 py-[13px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.02] active:before:bg-black/[0.05] disabled:pointer-events-none"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <span className={cn("text-[15px] font-normal", disabled ? "text-label-faint" : "text-label")}>{title}</span>
      <span className="flex items-center gap-1.5">
        <span
          className={cn(
            "text-[15px] font-normal transition-colors",
            disabled ? "text-[#c7c7cc]" : value ? "text-ios-blue" : "text-label-faint"
          )}
        >
          {value ?? placeholder}
        </span>
        <ChevronLeft
          aria-hidden="true"
          className={cn(
            "size-4 text-label-faint transition-transform duration-300 ease-ios",
            expanded && "-rotate-90"
          )}
          strokeWidth={2.2}
        />
      </span>
    </button>
  )
}

/** Height-animated container for inline pickers (like iOS inline date pickers). */
export function Expand({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-500 ease-ios",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      )}
    >
      <div className="min-h-0 overflow-hidden" inert={!open}>
        {children}
      </div>
    </div>
  )
}

/** Round iOS checkbox (filled blue when on). */
export function RoundCheck({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full border-[1.6px] transition-all duration-300 ease-ios-spring",
        checked ? "scale-100 border-ios-blue bg-ios-blue text-white" : "border-[#c7c7cc] bg-transparent text-transparent",
        className
      )}
    >
      <Check className={cn("size-3.5 transition-transform duration-300", checked ? "scale-100" : "scale-50")} strokeWidth={3} />
    </span>
  )
}

/** A selectable list row with a trailing checkmark (single or multi select). */
export function OptionRow({
  label,
  description,
  selected,
  onSelect,
  role = "option",
}: {
  label: string
  description?: string
  selected: boolean
  onSelect: () => void
  role?: "option" | "menuitemradio" | "menuitemcheckbox"
}) {
  return (
    <button
      aria-selected={selected}
      className="relative flex w-full items-center justify-between gap-3 py-[13px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]"
      onClick={onSelect}
      role={role}
      type="button"
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-normal text-label">{label}</span>
        {description ? <span className="text-[12px] font-normal text-label-quaternary">{description}</span> : null}
      </span>
      <Check
        aria-hidden="true"
        className={cn(
          "size-[18px] text-ios-blue transition-[opacity,scale] duration-300 ease-ios-spring",
          selected ? "scale-100 opacity-100" : "scale-50 opacity-0"
        )}
        strokeWidth={2.6}
      />
    </button>
  )
}
