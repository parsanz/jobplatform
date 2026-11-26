"use client"

import { useState } from "react"
import { Check, Minus, Plus } from "lucide-react"

import { FormGroup } from "@/components/ios/form"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { LANGUAGE_LEVELS, type LanguageItem } from "./types"

const COMMON_LANGUAGES = [
  "فارسی",
  "انگلیسی",
  "عربی",
  "ترکی",
  "آلمانی",
  "فرانسوی",
  "روسی",
  "اسپانیایی",
  "ایتالیایی",
  "چینی",
  "ژاپنی",
  "کره‌ای",
]

const LEVEL_OPTIONS = LANGUAGE_LEVELS.map((label, index) => ({ value: String(index + 1), label }))

type LanguagesSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: LanguageItem[]
  onSave: (items: LanguageItem[]) => Promise<void>
}

export function LanguagesSheet({ open, onOpenChange, items, onSave }: LanguagesSheetProps) {
  const [draft, setDraft] = useState<LanguageItem[]>(items)
  const [saving, setSaving] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(items)
  }

  const available = COMMON_LANGUAGES.filter((name) => !draft.some((item) => item.name === name))

  const save = async () => {
    setSaving(true)
    try {
      await onSave(draft)
      showToast("زبان‌ها ذخیره شد", "success")
      onOpenChange(false)
    } catch {
      showToast("ذخیره نشد؛ دوباره امتحان کن", "destructive")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      onOpenChange={onOpenChange}
      open={open}
      title="زبان‌ها"
      tone="grouped"
      trailing={
        <SheetConfirmButton label="ذخیره" loading={saving} onClick={() => void save()}>
          <Check className="size-5" strokeWidth={2.6} />
        </SheetConfirmButton>
      }
    >
      <div className="flex flex-col gap-5">
        {draft.length > 0 ? (
          <div className="flex flex-col gap-3">
            {draft.map((language) => (
              <div
                className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-ios-card animate-in fade-in-0 slide-in-from-bottom-1 duration-300"
                key={language.id}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-label">{language.name}</span>
                  <button
                    aria-label={`حذف ${language.name}`}
                    className="ios-press inline-flex size-7 items-center justify-center rounded-full bg-ios-red text-white outline-none focus-visible:ring-4 focus-visible:ring-ios-red/25"
                    onClick={() => setDraft((current) => current.filter((item) => item.id !== language.id))}
                    type="button"
                  >
                    <Minus aria-hidden="true" className="size-4" strokeWidth={3} />
                  </button>
                </div>
                <SegmentedControl
                  className="[&_button]:text-[11px]"
                  label={`سطح ${language.name}`}
                  onValueChange={(value) =>
                    setDraft((current) =>
                      current.map((item) => (item.id === language.id ? { ...item, level: Number(value) } : item))
                    )
                  }
                  options={LEVEL_OPTIONS}
                  value={String(language.level)}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white px-4 py-6 text-center text-[14px] font-normal text-label-tertiary shadow-ios-card">
            هنوز زبانی اضافه نکردی
          </p>
        )}

        {available.length > 0 ? (
          <FormGroup cardClassName="bg-transparent p-0 shadow-none" title="افزودن زبان">
            <div className="flex flex-wrap gap-2">
              {available.map((name) => (
                <button
                  className={cn(
                    "ios-press inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-[13px] font-normal text-label shadow-ios-card outline-none",
                    "hover:text-ios-blue focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  )}
                  key={name}
                  onClick={() =>
                    setDraft((current) => [...current, { id: crypto.randomUUID(), name, level: 3 }])
                  }
                  type="button"
                >
                  <Plus aria-hidden="true" className="size-3.5 text-ios-blue" strokeWidth={2.4} />
                  {name}
                </button>
              ))}
            </div>
          </FormGroup>
        ) : null}
      </div>
    </Sheet>
  )
}
