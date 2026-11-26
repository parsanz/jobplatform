import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const iosButtonVariants = cva(
  [
    "ios-press relative inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap font-semibold outline-none",
    "focus-visible:ring-4 focus-visible:ring-ios-blue/25",
    "disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-ios-blue text-white shadow-ios-blue hover:bg-[#0a84ff] disabled:bg-hairline disabled:text-label-faint disabled:shadow-none",
        secondary:
          "bg-white text-ios-blue shadow-[0_1px_1.5px_rgb(0_0_0/0.04),0_4px_12px_rgb(0_0_0/0.04)] hover:bg-white/80",
        tinted: "bg-grouped font-medium text-ios-blue hover:bg-[#e9e9ef]",
        gray: "bg-ios-fill-strong font-medium text-label hover:bg-[rgb(120_120_128/0.22)]",
        destructive: "bg-ios-fill-strong font-medium text-ios-red hover:bg-[rgb(120_120_128/0.22)]",
        plain: "font-medium text-ios-blue hover:opacity-70",
      },
      size: {
        lg: "h-[52px] rounded-[26px] px-6 text-[16px] [&_svg]:size-5",
        md: "h-[46px] rounded-[23px] px-5 text-[13px] [&_svg]:size-[18px]",
        sm: "h-10 rounded-[20px] px-4 text-[13px] [&_svg]:size-4",
        xs: "h-[34px] rounded-[17px] px-3.5 text-[12px] [&_svg]:size-4",
        alert: "h-12 rounded-[24px] px-4 text-[16px]",
        inline: "h-auto gap-[3px] rounded-md p-0 text-[13px] [&_svg]:size-[15px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

type IosButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof iosButtonVariants> & {
    asChild?: boolean
  }

function IosButton({ className, variant, size, asChild = false, type, ...props }: IosButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      className={cn(iosButtonVariants({ variant, size }), className)}
      data-slot="ios-button"
      type={asChild ? undefined : (type ?? "button")}
      {...props}
    />
  )
}

/** 44pt round "liquid glass" icon button used in toolbars. */
function GlassIconButton({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      aria-label={label}
      className={cn(
        "ios-press ios-glass inline-flex size-11 shrink-0 items-center justify-center rounded-full text-label",
        "shadow-[0_6px_9px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.06)] outline-none hover:bg-white/80",
        "focus-visible:ring-4 focus-visible:ring-ios-blue/25 [&_svg]:size-5",
        className
      )}
      title={label}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}

export { IosButton, GlassIconButton, iosButtonVariants }
