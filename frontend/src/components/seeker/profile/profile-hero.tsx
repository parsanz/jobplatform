"use client"

/* eslint-disable @next/next/no-img-element -- small static SVG decorations and user photos */

import { Calendar, Camera, Eye, MapPin, Settings, Share } from "lucide-react"

import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { faMonthYear, initialsOf } from "@/lib/format/fa"
import { cn } from "@/lib/utils"

/**
 * Soft blue gradient with the faint work-icon pattern behind the top of the screen.
 * `animated` makes the gradient itself flow: a wide multi-stop gradient slowly glides,
 * soft colour pools drift on top, and the palette gently breathes between blue, periwinkle and aqua.
 */
export function ProfileBackdrop({ animated = false, className }: { animated?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-[411px] overflow-hidden bg-gradient-to-b from-[#d6e7ff] via-[#e8f0fd] via-55% to-grouped lg:h-[440px]",
        className
      )}
    >
      {animated ? (
        <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_58%,transparent)]">
          <div className="mesh-gradient absolute inset-0" />
          <div className="mesh-grain absolute inset-0" />
        </div>
      ) : null}
      <div
        className={cn(
          "absolute inset-0 bg-[url('/figma/profile/hero-pattern.svg')] bg-[length:390px_369px] bg-top bg-repeat-x [mask-image:linear-gradient(to_bottom,black_40%,transparent_92%)]",
          "opacity-80"
        )}
      />
    </div>
  )
}

export function ProfileTopBar({ onShare, onSettings }: { onShare: () => void; onSettings: () => void }) {
  return (
    <div className="flex h-11 items-center justify-between">
      <h1 className="text-[28px] leading-none font-bold text-label">پروفایل</h1>
      <div className="flex items-center gap-2.5">
        <GlassIconButton label="اشتراک‌گذاری پروفایل" onClick={onShare}>
          <Share strokeWidth={1.8} />
        </GlassIconButton>
        <GlassIconButton label="تنظیمات" onClick={onSettings}>
          <Settings strokeWidth={1.8} />
        </GlassIconButton>
      </div>
    </div>
  )
}

type AvatarProps = {
  fullName: string
  photoUrl?: string | null
  openToWork: boolean
  /** Wraps the camera button (e.g. with the photo menu). Omit for read-only views. */
  renderCameraButton?: (button: React.ReactElement) => React.ReactNode
}

export function ProfileAvatar({ fullName, photoUrl, openToWork, renderCameraButton }: AvatarProps) {
  const cameraButton = (
    <button
      aria-label="تغییر عکس پروفایل"
      className="ios-press absolute top-[67px] left-[82px] inline-flex size-8 items-center justify-center rounded-full border-[2.5px] border-white bg-ios-blue text-white shadow-[0_2px_6px_rgb(0_0_0/0.15)] outline-none hover:bg-[#0a84ff] focus-visible:ring-4 focus-visible:ring-ios-blue/30"
      type="button"
    >
      <Camera aria-hidden="true" className="size-4" strokeWidth={2} />
    </button>
  )

  return (
    <div className="relative size-[104px]">
      <img
        alt=""
        className={cn(
          "absolute inset-0 size-[104px] transition-[opacity,scale] duration-700 ease-ios",
          openToWork ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
        src="/figma/profile/open-to-work-ring.svg"
      />
      <div
        className="absolute top-2 left-2 flex size-[88px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white text-[28px] font-semibold text-white"
        style={{ backgroundImage: "linear-gradient(135deg, #8bb9ff 0%, #2559e0 72%)" }}
      >
        {photoUrl ? (
          <img alt={fullName} className="size-full object-cover animate-in fade-in-0 zoom-in-95 duration-500" src={photoUrl} />
        ) : (
          initialsOf(fullName)
        )}
      </div>
      {renderCameraButton ? renderCameraButton(cameraButton) : null}
      <span
        className={cn(
          "absolute top-[94px] left-1/2 -translate-x-1/2 rounded-[10px] border-2 border-white bg-ios-green-deep px-[9px] pt-[3px] pb-1 text-[10px] font-medium whitespace-nowrap text-white",
          "transition-[opacity,translate] duration-500 ease-ios",
          openToWork ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0"
        )}
      >
        آماده‌ی به‌کار
      </span>
    </div>
  )
}

type ProfileIdentityProps = {
  fullName: string
  headline: string
  location: string
  memberSince: string
  avatar: React.ReactNode
  onAddHeadline?: () => void
  onShare?: () => void
  onEmployerPreview?: () => void
}

export function ProfileIdentity({
  fullName,
  headline,
  location,
  memberSince,
  avatar,
  onAddHeadline,
  onShare,
  onEmployerPreview,
}: ProfileIdentityProps) {
  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="flex w-full flex-col items-center pt-1.5">
        {avatar}
        <p className="mt-5 text-center text-[24px] font-semibold tracking-tight text-label">{fullName}</p>
        {headline ? (
          <p className="mt-1.5 text-center text-[14px] font-normal text-label-secondary">{headline}</p>
        ) : onAddHeadline ? (
          <button
            className="mt-1.5 rounded-md text-[14px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={onAddHeadline}
            type="button"
          >
            + عنوان شغلیت رو اضافه کن
          </button>
        ) : null}
        <div className="mt-1.5 flex items-center gap-3 text-[13px] font-normal text-label-tertiary">
          {location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden="true" className="size-[15px]" strokeWidth={1.8} />
              {location}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Calendar aria-hidden="true" className="size-[15px]" strokeWidth={1.8} />
            عضو از {faMonthYear(memberSince)}
          </span>
        </div>
      </div>

      {onEmployerPreview && onShare ? (
        <div className="flex w-full items-center gap-2.5">
          <IosButton className="flex-1" onClick={onEmployerPreview} variant="primary">
            <Eye aria-hidden="true" strokeWidth={2} />
            پیش‌نمایش از نگاه کارفرما
          </IosButton>
          <IosButton className="w-[126px]" onClick={onShare} variant="secondary">
            <Share aria-hidden="true" strokeWidth={2} />
            اشتراک‌گذاری
          </IosButton>
        </div>
      ) : null}
    </div>
  )
}
