"use client"

/* eslint-disable @next/next/no-img-element -- company logos */

import { useMemo, useState } from "react"
import { Check, Plus, Sparkles, Trash2 } from "lucide-react"

import { ConfirmPopover } from "@/components/ios/confirm-popover"
import { Expand, FormDivider, FormGroup, TextAreaField, TextField, ToggleRow, ValueRow } from "@/components/ios/form"
import { MonthYearPicker } from "@/components/ios/month-year-picker"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { compareYearMonth, currentYearMonth, formatYearMonth } from "@/lib/format/jalali"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { EMPLOYMENT_TYPES, type EmploymentType, type ExperienceItem, type YearMonth } from "./types"

export type CompanySuggestion = { name: string; meta: string; logoUrl?: string }

type ExperienceSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** null = add a new record */
  item: ExperienceItem | null
  companies: CompanySuggestion[]
  onSave: (item: ExperienceItem) => Promise<void>
  onDelete: (item: ExperienceItem) => Promise<void>
}

type Draft = {
  title: string
  company: string
  logoUrl?: string
  employment: EmploymentType
  current: boolean
  start: YearMonth | null
  end: YearMonth | null
  summary: string
}

type Errors = Partial<Record<"title" | "company" | "start" | "end", string>>

const SUMMARY_MAX = 500

function toDraft(item: ExperienceItem | null): Draft {
  return item
    ? {
        title: item.title,
        company: item.company,
        logoUrl: item.logoUrl,
        employment: item.employment,
        current: item.end === null,
        start: item.start,
        end: item.end,
        summary: item.summary,
      }
    : { title: "", company: "", employment: "تمام‌وقت", current: false, start: null, end: null, summary: "" }
}

export function ExperienceSheet({ open, onOpenChange, item, companies, onSave, onDelete }: ExperienceSheetProps) {
  const today = useMemo(() => currentYearMonth(), [])
  const [draft, setDraft] = useState<Draft>(() => toDraft(item))
  const [errors, setErrors] = useState<Errors>({})
  const [picker, setPicker] = useState<"start" | "end" | null>(null)
  const [companyFocused, setCompanyFocused] = useState(false)
  const [saving, setSaving] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(toDraft(item))
      setErrors({})
      setPicker(null)
    }
  }

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key as keyof Errors]
      return next
    })
  }

  const query = draft.company.trim()
  const exactMatch = companies.find((company) => company.name === query)
  const suggestions = query
    ? companies.filter((company) => company.name.includes(query) && company.name !== query).slice(0, 3)
    : []
  const showSuggestions = companyFocused && query.length > 0 && !exactMatch

  const validate = (): Errors => {
    const next: Errors = {}
    if (!draft.title.trim()) next.title = "عنوان شغلی رو وارد کن"
    if (!draft.company.trim()) next.company = "اسم شرکت رو وارد کن"
    if (!draft.start) next.start = "تاریخ شروع رو انتخاب کن"
    if (!draft.current && draft.start && draft.end && compareYearMonth(draft.end, draft.start) < 0)
      next.end = "تاریخ پایان باید بعد از شروع باشه"
    if (!draft.current && !draft.end) next.end = "تاریخ پایان رو انتخاب کن"
    return next
  }

  const save = async () => {
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0 || !draft.start) return
    setSaving(true)
    try {
      await onSave({
        id: item?.id ?? crypto.randomUUID(),
        title: draft.title.trim(),
        company: draft.company.trim(),
        logoUrl: draft.logoUrl,
        employment: draft.employment,
        start: draft.start,
        end: draft.current ? null : draft.end,
        summary: draft.summary.trim(),
      })
      showToast(item ? "تغییرات ذخیره شد" : "سابقه‌ی جدید اضافه شد", "success")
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
      title={item ? "ویرایش سابقه‌ی کار" : "سابقه‌ی جدید"}
      tone="grouped"
      trailing={
        <SheetConfirmButton label="ذخیره" loading={saving} onClick={() => void save()}>
          <Check className="size-5" strokeWidth={2.6} />
        </SheetConfirmButton>
      }
    >
      <div className="flex flex-col gap-5">
        <FormGroup title="اطلاعات اصلی">
          <TextField
            autoComplete="organization-title"
            error={errors.title}
            label="عنوان شغلی"
            onChange={(event) => update({ title: event.target.value })}
            placeholder="مثلاً حسابدار"
            value={draft.title}
          />
          <FormDivider />
          <TextField
            autoComplete="organization"
            error={errors.company}
            label="شرکت"
            onBlur={() => window.setTimeout(() => setCompanyFocused(false), 150)}
            onChange={(event) => update({ company: event.target.value, logoUrl: undefined })}
            onFocus={() => setCompanyFocused(true)}
            placeholder="اسم شرکت یا سازمان"
            trailing={
              draft.logoUrl ? (
                <img
                  alt=""
                  className="size-7 rounded-lg border border-hairline object-contain animate-in fade-in-0 zoom-in-90"
                  src={draft.logoUrl}
                />
              ) : null
            }
            value={draft.company}
          />
        </FormGroup>

        <Expand open={showSuggestions}>
          {/* padding keeps the floating shadow inside the clipped expand area */}
          <div className="-mx-3 -my-2 px-3 pt-1 pb-6">
          <div className="rounded-2xl bg-white px-3.5 py-1 shadow-[0_12px_28px_rgb(0_0_0/0.1),0_2px_3px_rgb(0_0_0/0.05)]">
            {suggestions.map((company) => (
              <button
                className="flex w-full items-center gap-3 border-b border-separator py-2.5 text-start outline-none last:border-0 hover:opacity-80"
                key={company.name}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  update({ company: company.name, logoUrl: company.logoUrl })
                  setCompanyFocused(false)
                }}
                type="button"
              >
                {company.logoUrl ? (
                  <img alt="" className="size-9 rounded-[11px] border border-hairline object-contain" src={company.logoUrl} />
                ) : (
                  <span className="inline-flex size-9 items-center justify-center rounded-[11px] bg-grouped text-[13px] font-normal text-label-tertiary">
                    {company.name[0]}
                  </span>
                )}
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-label">{company.name}</span>
                  <span className="text-[12px] font-normal whitespace-pre text-label-quaternary">{company.meta}</span>
                </span>
              </button>
            ))}
            <button
              className="flex w-full items-center gap-3 py-2.5 text-start outline-none hover:opacity-80"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setCompanyFocused(false)}
              type="button"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-tint-blue text-ios-blue">
                <Plus aria-hidden="true" className="size-[18px]" strokeWidth={2.4} />
              </span>
              <span className="text-[14px] font-medium text-ios-blue">افزودن «{query}» به‌عنوان شرکت جدید</span>
            </button>
          </div>
          </div>
        </Expand>

        <FormGroup title="نوع همکاری" cardClassName="bg-transparent p-0 shadow-none">
          <SegmentedControl
            label="نوع همکاری"
            onValueChange={(employment) => update({ employment })}
            options={EMPLOYMENT_TYPES.map((value) => ({ value, label: value }))}
            value={draft.employment}
          />
        </FormGroup>

        <FormGroup
          footer={errors.start || errors.end ? <span className="text-ios-red">{errors.start ?? errors.end}</span> : undefined}
          title="زمان"
        >
          <ToggleRow
            checked={draft.current}
            onCheckedChange={(current) => {
              update({ current, end: current ? null : draft.end })
              if (current && picker === "end") setPicker(null)
            }}
            title="هنوز اینجا کار می‌کنم"
          />
          <FormDivider />
          <ValueRow
            expanded={picker === "start"}
            onClick={() => {
              if (!draft.start) update({ start: { year: today.year - 1, month: today.month } })
              setPicker((current) => (current === "start" ? null : "start"))
            }}
            placeholder="انتخاب کن"
            title="تاریخ شروع"
            value={draft.start ? formatYearMonth(draft.start) : undefined}
          />
          <Expand open={picker === "start"}>
            {draft.start ? (
              <MonthYearPicker max={today} onChange={(start) => update({ start })} value={draft.start} />
            ) : null}
          </Expand>
          <FormDivider />
          <ValueRow
            disabled={draft.current}
            expanded={picker === "end"}
            onClick={() => {
              if (!draft.end) update({ end: today })
              setPicker((current) => (current === "end" ? null : "end"))
            }}
            placeholder={draft.current ? "اکنون" : "انتخاب کن"}
            title="تاریخ پایان"
            value={!draft.current && draft.end ? formatYearMonth(draft.end) : draft.current ? "اکنون" : undefined}
          />
          <Expand open={picker === "end" && !draft.current}>
            {draft.end ? (
              <MonthYearPicker
                max={today}
                min={draft.start ?? undefined}
                onChange={(end) => update({ end })}
                value={draft.end}
              />
            ) : null}
          </Expand>
        </FormGroup>

        <FormGroup
          footer="عدد و نتیجه بنویس؛ کارفرماها دستاورد قابل اندازه‌گیری رو بیشتر می‌بینن"
          title="توضیحات و دستاوردها"
        >
          <TextAreaField
            action={
              <button
                className="ios-press inline-flex items-center gap-[5px] rounded-full bg-[#f1ebff] px-2.5 py-1.5 text-[12px] font-medium text-[#6d28d9] outline-none hover:bg-[#e9e0ff] focus-visible:ring-2 focus-visible:ring-[#6d28d9]/30"
                onClick={() =>
                  showToast("بازنویسی هوشمند به‌زودی", "default", { description: "فعلاً متن رو خودت ویرایش کن" })
                }
                type="button"
              >
                <Sparkles aria-hidden="true" className="size-[13px]" strokeWidth={2} />
                حرفه‌ای‌ترش کن
              </button>
            }
            aria-label="توضیحات و دستاوردها"
            maxLength={SUMMARY_MAX}
            onChange={(event) => update({ summary: event.target.value })}
            placeholder="مثلاً: مدیریت تیم ۴ نفره و رشد ۳۵٪ فروش در یک سال"
            value={draft.summary}
            valueLength={draft.summary.length}
          />
        </FormGroup>

        {item ? (
          <ConfirmPopover
            actionLabel="حذف سابقه"
            description={`«${item.title}» در ${item.company} از پروفایلت پاک می‌شه.`}
            onConfirm={() => {
              void onDelete(item).then(() => onOpenChange(false))
            }}
            title="این سابقه حذف بشه؟"
          >
            <button
              className={cn(
                "ios-press flex h-[50px] w-full items-center justify-center gap-1.5 rounded-full bg-white text-[15px] font-medium text-ios-red shadow-ios-card outline-none",
                "hover:bg-white/80 focus-visible:ring-4 focus-visible:ring-ios-red/20"
              )}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-[18px]" strokeWidth={2} />
              حذف این سابقه
            </button>
          </ConfirmPopover>
        ) : null}
      </div>
    </Sheet>
  )
}
