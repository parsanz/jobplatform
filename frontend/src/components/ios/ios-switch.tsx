"use client"

import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * iOS 26 style switch (64×28, pill knob). In RTL the "on" position is on the left,
 * mirroring how iOS lays out switches for right-to-left languages.
 */
export function IosSwitch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "group/switch relative inline-flex h-7 w-16 shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none",
        "bg-ios-fill-strong transition-colors duration-300 ease-ios data-[state=checked]:bg-ios-green",
        "focus-visible:ring-4 focus-visible:ring-ios-blue/25 disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      data-slot="ios-switch"
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block h-6 w-[38px] rounded-full bg-white",
          "shadow-[0_3px_8px_rgb(0_0_0/0.06),0_1px_3px_rgb(0_0_0/0.12)]",
          "transition-[translate,width] duration-300 ease-ios-spring",
          // pressed: the knob stretches toward the centre like on iOS
          "group-active/switch:w-11",
          "rtl:data-[state=checked]:-translate-x-[22px] ltr:data-[state=checked]:translate-x-[22px]",
          "rtl:group-active/switch:data-[state=checked]:-translate-x-4 ltr:group-active/switch:data-[state=checked]:translate-x-4"
        )}
      />
    </SwitchPrimitive.Root>
  )
}
