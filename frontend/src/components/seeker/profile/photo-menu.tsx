"use client"

import { useRef } from "react"
import { Camera, ImageIcon, Trash2 } from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { showToast } from "@/stores/toast-store"

const MAX_PHOTO_BYTES = 8 * 1024 * 1024

type PhotoMenuProps = {
  hasPhoto: boolean
  onPick: (file: File) => void
  onRemove: () => void
  children: React.ReactNode
}

/** Glass menu anchored to the avatar's camera button: take a photo, pick one, or remove it. */
export function PhotoMenu({ hasPhoto, onPick, onRemove, children }: PhotoMenuProps) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const libraryRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      showToast("فقط فایل تصویری قبول می‌شه", "destructive")
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      showToast("حجم عکس بیشتر از ۸ مگابایته", "destructive", { description: "یه عکس سبک‌تر انتخاب کن" })
      return
    }
    onPick(file)
  }

  const itemClass =
    "flex h-12 cursor-pointer items-center justify-between gap-6 px-[18px] text-[16px] font-normal text-label outline-none select-none data-[highlighted]:bg-black/[0.05] [&_svg]:size-5"

  return (
    <>
      {[cameraRef, libraryRef].map((ref, index) => (
        <input
          accept="image/*"
          capture={index === 0 ? "user" : undefined}
          className="sr-only"
          key={index}
          onChange={(event) => {
            handleFile(event.target.files?.[0])
            event.target.value = ""
          }}
          ref={ref}
          tabIndex={-1}
          type="file"
        />
      ))}
      <DropdownMenu.Root dir="rtl">
        <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="center"
            className="z-50 w-[250px] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-hidden rounded-[28px] bg-white/85 py-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14),0_1px_1.5px_rgb(0_0_0/0.06)] backdrop-blur-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
            sideOffset={10}
          >
            <DropdownMenu.Label className="px-[18px] pt-2 pb-1.5 text-[11px] font-normal text-label-quaternary">
              پروفایل‌های عکس‌دار ۲ برابر بیشتر دیده می‌شن
            </DropdownMenu.Label>
            <DropdownMenu.Item className={itemClass} onSelect={() => cameraRef.current?.click()}>
              گرفتن عکس
              <Camera strokeWidth={1.8} />
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="mx-3 h-px bg-[rgb(60_60_67/0.12)]" />
            <DropdownMenu.Item className={itemClass} onSelect={() => libraryRef.current?.click()}>
              انتخاب از گالری
              <ImageIcon strokeWidth={1.8} />
            </DropdownMenu.Item>
            {hasPhoto ? (
              <>
                <DropdownMenu.Separator className="mx-3 h-px bg-[rgb(60_60_67/0.12)]" />
                <DropdownMenu.Item className={`${itemClass} text-ios-red`} onSelect={onRemove}>
                  حذف عکس
                  <Trash2 strokeWidth={1.8} />
                </DropdownMenu.Item>
              </>
            ) : null}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </>
  )
}
