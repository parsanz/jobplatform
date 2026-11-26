"use client"

import { useState } from "react"
import { Check, Copy, Ellipsis, Link2, Mail, MessageSquare } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { IosSwitch } from "@/components/ios/ios-switch"
import { Sheet } from "@/components/ios/sheet"
import { StyledQrCode } from "@/components/ios/styled-qr-code"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

type ShareSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  fullName: string
  url: string
  publicLink: boolean
  onPublicLinkChange: (value: boolean) => void
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function ShareSheet({ open, onOpenChange, fullName, url, publicLink, onPublicLinkChange }: ShareSheetProps) {
  const [copied, setCopied] = useState(false)
  const shareText = `پروفایل کاری ${fullName} در ${fa.app.name}: ${url}`
  const displayUrl = url.replace(/^https?:\/\//, "")

  const copyLink = async () => {
    if (await copyText(url)) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } else {
      showToast("کپی نشد؛ لینک رو دستی انتخاب کن", "destructive")
    }
  }

  const targets = [
    {
      label: "پیام",
      className: "bg-ios-green",
      icon: <MessageSquare strokeWidth={2} />,
      onClick: () => window.open(`sms:?&body=${encodeURIComponent(shareText)}`),
    },
    {
      label: "ایمیل",
      className: "bg-ios-blue",
      icon: <Mail strokeWidth={2} />,
      onClick: () =>
        window.open(`mailto:?subject=${encodeURIComponent(`پروفایل ${fullName}`)}&body=${encodeURIComponent(shareText)}`),
    },
    {
      label: "کپی متن",
      className: "bg-label-quaternary",
      icon: <Copy strokeWidth={2} />,
      onClick: async () => {
        if (await copyText(shareText)) showToast("متن معرفی کپی شد", "success")
      },
    },
    {
      label: "بیشتر",
      className: "bg-[#c7c7cc]",
      icon: <Ellipsis strokeWidth={2.4} />,
      onClick: async () => {
        if (navigator.share) {
          await navigator.share({ title: fullName, text: shareText, url }).catch(() => undefined)
        } else if (await copyText(url)) {
          showToast("لینک کپی شد", "success")
        }
      },
    },
  ]

  return (
    <Sheet onOpenChange={onOpenChange} open={open} title="اشتراک‌گذاری پروفایل">
      <div className="flex flex-col gap-[18px]">
        <div className="relative flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-b from-[#dcebff] to-grouped px-5 pt-5 pb-[18px]">
          <div
            className={cn(
              "rounded-[20px] bg-white p-3 shadow-[0_4px_14px_rgb(0_0_0/0.06)] transition-[filter,opacity] duration-500",
              !publicLink && "opacity-40 blur-[6px]"
            )}
          >
            <StyledQrCode size={150} value={url} />
          </div>
          {!publicLink ? (
            <span className="absolute top-[86px] rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-label shadow-ios-card">
              لینک عمومی خاموشه
            </span>
          ) : null}
          <p className="text-[17px] font-semibold text-label">{fullName}</p>
          <p className="text-[12px] font-normal text-label-tertiary">برای دیدن پروفایل، کد رو با دوربین گوشی اسکن کن</p>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[14px] bg-grouped py-1.5 ps-3.5 pe-1.5">
          <span className="flex min-w-0 items-center gap-1.5 text-label-tertiary">
            <Link2 aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.2} />
            <span className="truncate text-[14px] font-medium text-label" dir="ltr">
              {displayUrl}
            </span>
          </span>
          <IosButton
            className={cn("min-w-[72px]", copied && "bg-ios-green shadow-none hover:bg-ios-green")}
            disabled={!publicLink}
            onClick={() => void copyLink()}
            size="xs"
          >
            {copied ? <Check aria-hidden="true" strokeWidth={3} /> : <Copy aria-hidden="true" strokeWidth={2.4} />}
            {copied ? "کپی شد" : "کپی"}
          </IosButton>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {targets.map((target) => (
            <button
              className="group ios-press flex flex-col items-center gap-1.5 rounded-2xl py-1 outline-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              disabled={!publicLink}
              key={target.label}
              onClick={() => void target.onClick()}
              type="button"
            >
              <span
                className={cn(
                  "inline-flex size-14 items-center justify-center rounded-2xl text-white transition-[filter] group-hover:brightness-105 [&_svg]:size-[26px]",
                  target.className
                )}
              >
                {target.icon}
              </span>
              <span className="text-[12px] font-normal text-label-secondary">{target.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-grouped-soft px-4 py-3">
          <div className="flex flex-col gap-0.5">
            <label className="text-[15px] font-medium text-label" htmlFor="public-link-switch">
              لینک عمومی فعال باشه
            </label>
            <p className="text-[12px] leading-[18px] font-normal text-label-quaternary">
              حقوق و شماره تماس توی لینک عمومی نمایش داده نمی‌شن
            </p>
          </div>
          <IosSwitch checked={publicLink} id="public-link-switch" onCheckedChange={onPublicLinkChange} />
        </div>
      </div>
    </Sheet>
  )
}
