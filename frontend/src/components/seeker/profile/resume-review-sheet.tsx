"use client"

/* eslint-disable @next/next/no-img-element -- static design asset */

import { useState } from "react"
import { Check, Plus } from "lucide-react"

import { RoundCheck } from "@/components/ios/form"
import { IosButton } from "@/components/ios/ios-button"
import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { formatPeriod } from "@/lib/format/jalali"
import { cn } from "@/lib/utils"

import type { CertificateItem, ExperienceItem, ExtractedResumeData } from "./types"

export type ResumeSelection = {
  experience: ExperienceItem[]
  skills: string[]
  certificates: CertificateItem[]
}

type ResumeReviewSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: ExtractedResumeData
  /** Strength after adding `count` items, for the footnote. */
  projectedPercent: (selection: ResumeSelection) => number
  onConfirm: (selection: ResumeSelection) => Promise<void>
}

function initialKeys(data: ExtractedResumeData) {
  return new Set([
    ...data.experience.filter((item) => !item.duplicate).map((item) => `exp:${item.id}`),
    ...data.skills.slice(0, Math.max(0, data.skills.length - 1)).map((skill) => `skill:${skill}`),
    ...data.certificates.map((item) => `cert:${item.id}`),
  ])
}

function Badge({ duplicate }: { duplicate?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-[7px] px-[7px] pt-0.5 pb-[3px] text-[10px] font-medium",
        duplicate ? "bg-grouped text-label-quaternary" : "bg-tint-green text-[#248a3d]"
      )}
    >
      {duplicate ? "تکراری" : "جدید"}
    </span>
  )
}

export function ResumeReviewSheet({ open, onOpenChange, data, projectedPercent, onConfirm }: ResumeReviewSheetProps) {
  const [selected, setSelected] = useState<Set<string>>(() => initialKeys(data))
  const [saving, setSaving] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setSelected(initialKeys(data))
  }

  const toggle = (key: string) =>
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const selection: ResumeSelection = {
    experience: data.experience.filter((item) => selected.has(`exp:${item.id}`)),
    skills: data.skills.filter((skill) => selected.has(`skill:${skill}`)),
    certificates: data.certificates.filter((item) => selected.has(`cert:${item.id}`)),
  }
  const count = selection.experience.length + selection.skills.length + selection.certificates.length

  const confirm = async () => {
    setSaving(true)
    try {
      await onConfirm(selection)
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  const groupHeader = (title: string, total: number) => (
    <div className="flex items-center justify-between px-1">
      <p className="text-[13px] font-normal text-label-tertiary">{title}</p>
      <p className="text-[12px] font-normal text-label-quaternary">{faDigits(total)} مورد</p>
    </div>
  )

  const row = (key: string, title: string, meta: string, duplicate?: boolean) => {
    const on = selected.has(key)
    return (
      <button
        aria-pressed={on}
        className="relative flex w-full items-center gap-3 py-[13px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors active:before:bg-black/[0.04]"
        key={key}
        onClick={() => toggle(key)}
        type="button"
      >
        <RoundCheck checked={on} />
        <span className="flex min-w-0 flex-col gap-[3px]">
          <span className="flex items-center gap-1.5">
            <span className={cn("text-[14px] font-medium transition-colors", on ? "text-label" : "text-label-quaternary")}>
              {title}
            </span>
            <Badge duplicate={duplicate} />
          </span>
          <span className="text-[12px] font-normal whitespace-pre text-label-quaternary">{meta}</span>
        </span>
      </button>
    )
  }

  return (
    <Sheet
      footer={
        <div className="flex flex-col items-center gap-2">
          <IosButton className="w-full" disabled={count === 0 || saving} onClick={() => void confirm()} size="lg">
            {count === 0 ? "موردی انتخاب نشده" : `افزودن ${faDigits(count)} مورد به پروفایل`}
          </IosButton>
          <p className="text-[12px] font-normal text-label-tertiary">
            بعد از افزودن، قدرت پروفایلت به {faDigits(projectedPercent(selection))}٪ می‌رسه
          </p>
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="بررسی اطلاعات رزومه"
      tone="grouped"
      trailing={
        <SheetConfirmButton disabled={count === 0} label="افزودن" loading={saving} onClick={() => void confirm()}>
          <Check className="size-5" strokeWidth={2.6} />
        </SheetConfirmButton>
      }
    >
      <div className="flex flex-col gap-[22px]">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-[10px]"
            style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6 0%, #007aff 71%)" }}
          >
            <img alt="" className="size-4" src="/figma/profile/spark.svg" />
          </span>
          <p className="text-[13px] leading-[22px] font-normal text-label-secondary">
            این موارد رو از رزومه‌ات پیدا کردیم. هر کدوم رو نمی‌خوای، تیکش رو بردار؛ بعداً هم قابل ویرایشن.
          </p>
        </div>

        {data.experience.length ? (
          <div className="flex flex-col gap-2">
            {groupHeader("سوابق کاری", data.experience.length)}
            <div className="divide-y divide-separator rounded-[18px] bg-white px-4 py-0.5 shadow-ios-card">
              {data.experience.map((item) =>
                row(
                  `exp:${item.id}`,
                  item.title,
                  item.duplicate ? `${item.company}  •  از قبل در پروفایلت هست` : `${item.company}  •  ${formatPeriod(item.start, item.end)}`,
                  item.duplicate
                )
              )}
            </div>
          </div>
        ) : null}

        {data.skills.length ? (
          <div className="flex flex-col gap-2">
            {groupHeader("مهارت‌ها", data.skills.length)}
            <div className="flex flex-wrap gap-2 rounded-[18px] bg-white p-3.5 shadow-ios-card">
              {data.skills.map((skill) => {
                const on = selected.has(`skill:${skill}`)
                return (
                  <button
                    aria-pressed={on}
                    className={cn(
                      "ios-press inline-flex items-center gap-[5px] rounded-xl py-[7px] ps-2.5 pe-3 text-[13px] font-medium outline-none transition-colors duration-300",
                      on ? "bg-tint-blue text-ios-blue-deep" : "bg-grouped text-label-tertiary"
                    )}
                    key={skill}
                    onClick={() => toggle(`skill:${skill}`)}
                    type="button"
                  >
                    {on ? <Check aria-hidden="true" className="size-[13px]" strokeWidth={2.6} /> : <Plus aria-hidden="true" className="size-[13px]" strokeWidth={2.4} />}
                    {skill}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {data.certificates.length ? (
          <div className="flex flex-col gap-2">
            {groupHeader("دوره‌ها و گواهی‌ها", data.certificates.length)}
            <div className="divide-y divide-separator rounded-[18px] bg-white px-4 py-0.5 shadow-ios-card">
              {data.certificates.map((item) => row(`cert:${item.id}`, item.title, item.meta))}
            </div>
          </div>
        ) : null}
      </div>
    </Sheet>
  )
}
