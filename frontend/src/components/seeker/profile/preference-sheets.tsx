"use client"

import { useMemo, useState } from "react"
import { Check, Lock, Plus, Search, TrendingUp, X } from "lucide-react"

import { FormGroup, OptionRow, ToggleRow } from "@/components/ios/form"
import { RangeSlider } from "@/components/ios/range-slider"
import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import type { JobPreferences, SalaryPreference } from "./types"

export type PreferenceKind = "titles" | "workTypes" | "cities" | "salary" | "start"

export const WORK_TYPE_OPTIONS = ["تمام‌وقت", "پاره‌وقت", "حضوری", "دورکاری", "هیبرید", "پروژه‌ای", "کارآموزی"]
export const CITY_OPTIONS = [
  "تهران",
  "کرج",
  "اصفهان",
  "شیراز",
  "مشهد",
  "تبریز",
  "قم",
  "رشت",
  "اهواز",
  "کرمان",
  "یزد",
  "قزوین",
  "همدان",
  "ساری",
]
export const START_OPTIONS = ["فوری", "تا ۲ هفته‌ی دیگه", "تا ۱ ماه دیگه", "تا ۳ ماه دیگه", "فعلاً فقط بررسی می‌کنم"]
const TITLE_SUGGESTIONS = ["کارشناس فروش", "سرپرست فروش", "کارشناس بازاریابی", "مدیر فروش", "کارشناس پشتیبانی مشتری"]
const MAX_TITLES = 5

const SALARY_RANGE = { min: 10, max: 60, marketMedian: 24 }

const titles: Record<PreferenceKind, string> = {
  titles: "عنوان‌های شغلی",
  workTypes: "نوع همکاری",
  cities: "شهر",
  salary: "حقوق درخواستی",
  start: "زمان شروع",
}

export function formatSalary(salary: SalaryPreference | null, withUnit = false) {
  if (!salary) return undefined
  const range = `${faDigits(salary.min)} تا ${faDigits(salary.max)} میلیون`
  return withUnit ? `${range} تومان` : range
}

/** Share of sample listings whose offered range overlaps yours (offers spread about ±5M around a bell curve). */
function marketShare(min: number, max: number) {
  const erf = (x: number) => {
    const t = 1 / (1 + 0.3275911 * Math.abs(x))
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
    return Math.sign(x) * y
  }
  const cdf = (x: number) => 0.5 * (1 + erf((x - SALARY_RANGE.marketMedian) / (7 * Math.SQRT2)))
  return Math.round((cdf(max + 5) - cdf(min - 5)) * 100)
}

type PreferenceSheetProps = {
  kind: PreferenceKind | null
  onOpenChange: (open: boolean) => void
  preferences: JobPreferences
  /** Used in the salary insight, e.g. "کارشناس فروش". */
  roleLabel: string
  onSave: (next: JobPreferences) => Promise<void>
}

export function PreferenceSheet({ kind, onOpenChange, preferences, roleLabel, onSave }: PreferenceSheetProps) {
  const [draft, setDraft] = useState<JobPreferences>(preferences)
  const [query, setQuery] = useState("")
  const [saving, setSaving] = useState(false)
  const [lastKind, setLastKind] = useState<PreferenceKind | null>(kind)

  // keep the last kind while closing so the content doesn't vanish mid-animation
  if (kind !== lastKind && kind !== null) {
    setLastKind(kind)
    setDraft(preferences)
    setQuery("")
  }
  const shown = kind ?? lastKind

  const toggleIn = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

  const salary = draft.salary ?? { min: 20, max: 30, negotiable: true, employersOnly: true }
  const share = useMemo(() => marketShare(salary.min, salary.max), [salary.min, salary.max])

  const save = async () => {
    setSaving(true)
    try {
      await onSave(shown === "salary" ? { ...draft, salary } : draft)
      showToast("ترجیحات ذخیره شد", "success")
      onOpenChange(false)
    } catch {
      showToast("ذخیره نشد؛ دوباره امتحان کن", "destructive")
    } finally {
      setSaving(false)
    }
  }

  const addTitle = (raw: string) => {
    const value = raw.trim()
    if (!value || draft.titles.includes(value)) return
    if (draft.titles.length >= MAX_TITLES) {
      showToast(`حداکثر ${faDigits(MAX_TITLES)} عنوان`, "default")
      return
    }
    setDraft((current) => ({ ...current, titles: [...current.titles, value] }))
    setQuery("")
  }

  return (
    <Sheet
      onOpenChange={onOpenChange}
      open={kind !== null}
      title={shown ? titles[shown] : ""}
      tone={shown === "salary" ? "material" : "grouped"}
      trailing={
        <SheetConfirmButton label="ذخیره" loading={saving} onClick={() => void save()}>
          <Check className="size-5" strokeWidth={2.6} />
        </SheetConfirmButton>
      }
    >
      {shown === "titles" ? (
        <div className="flex flex-col gap-5">
          <form
            className="flex h-[42px] items-center gap-2 rounded-[21px] bg-white px-3 shadow-ios-card focus-within:ring-2 focus-within:ring-ios-blue/30"
            onSubmit={(event) => {
              event.preventDefault()
              addTitle(query)
            }}
          >
            <Plus aria-hidden="true" className="size-[18px] text-label-quaternary" strokeWidth={2.2} />
            <input
              aria-label="عنوان شغلی جدید"
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-normal text-label outline-none placeholder:text-label-quaternary"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="یه عنوان بنویس و Enter بزن"
              value={query}
            />
          </form>
          <div className="flex flex-wrap gap-2">
            {draft.titles.map((title) => (
              <span
                className="inline-flex items-center gap-1.5 rounded-xl bg-tint-blue py-2 ps-3 pe-2 text-[13px] font-medium text-ios-blue-deep animate-in fade-in-0 zoom-in-95"
                key={title}
              >
                {title}
                <button
                  aria-label={`حذف ${title}`}
                  className="inline-flex size-5 items-center justify-center rounded-full hover:bg-ios-blue/10"
                  onClick={() => setDraft((current) => ({ ...current, titles: current.titles.filter((item) => item !== title) }))}
                  type="button"
                >
                  <X aria-hidden="true" className="size-3" strokeWidth={2.6} />
                </button>
              </span>
            ))}
          </div>
          <FormGroup footer={`تا ${faDigits(MAX_TITLES)} عنوان؛ پیشنهادهای شغلی بر اساس همین‌ها انتخاب می‌شن`} title="پیشنهادها">
            <div className="divide-y divide-separator">
              {TITLE_SUGGESTIONS.filter((title) => !draft.titles.includes(title)).map((title) => (
                <OptionRow key={title} label={title} onSelect={() => addTitle(title)} selected={false} />
              ))}
            </div>
          </FormGroup>
        </div>
      ) : null}

      {shown === "workTypes" ? (
        <FormGroup footer="هر چندتا که برات مناسبه رو انتخاب کن" title="کدوم مدل همکاری رو ترجیح می‌دی؟">
          <div className="divide-y divide-separator" role="listbox" aria-multiselectable="true">
            {WORK_TYPE_OPTIONS.map((option) => (
              <OptionRow
                key={option}
                label={option}
                onSelect={() => setDraft((current) => ({ ...current, workTypes: toggleIn(current.workTypes, option) }))}
                selected={draft.workTypes.includes(option)}
              />
            ))}
          </div>
        </FormGroup>
      ) : null}

      {shown === "cities" ? (
        <div className="flex flex-col gap-5">
          <label className="flex h-[42px] items-center gap-2 rounded-[21px] bg-ios-fill px-3 focus-within:ring-2 focus-within:ring-ios-blue/30">
            <Search aria-hidden="true" className="size-[18px] text-label-quaternary" strokeWidth={2.2} />
            <span className="sr-only">جستجوی شهر</span>
            <input
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-normal text-label outline-none placeholder:text-label-quaternary"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی شهر"
              type="search"
              value={query}
            />
          </label>
          <FormGroup aside={<span className="text-[12px] font-normal text-label-quaternary">{faDigits(draft.cities.length)} انتخاب</span>} title="شهرها">
            <div className="divide-y divide-separator" role="listbox" aria-multiselectable="true">
              {CITY_OPTIONS.filter((city) => city.includes(query.trim())).map((city) => (
                <OptionRow
                  key={city}
                  label={city}
                  onSelect={() => setDraft((current) => ({ ...current, cities: toggleIn(current.cities, city) }))}
                  selected={draft.cities.includes(city)}
                />
              ))}
            </div>
          </FormGroup>
        </div>
      ) : null}

      {shown === "start" ? (
        <FormGroup footer="کارفرماها آگهی‌های فوری رو اول به آماده‌ترها نشون می‌دن" title="کی می‌تونی شروع کنی؟">
          <div className="divide-y divide-separator" role="listbox">
            {START_OPTIONS.map((option) => (
              <OptionRow
                key={option}
                label={option}
                onSelect={() => setDraft((current) => ({ ...current, start: option }))}
                selected={draft.start === option}
              />
            ))}
          </div>
        </FormGroup>
      ) : null}

      {shown === "salary" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-0.5 pt-1.5 text-center">
            <p className="text-[28px] font-semibold text-label tabular-nums">{formatSalary(salary, true)}</p>
            <p className="text-[13px] font-normal text-label-quaternary">ماهانه، خالص</p>
          </div>
          <RangeSlider
            labels={[`حداقل ${faDigits(salary.min)} میلیون`, `حداکثر ${faDigits(salary.max)} میلیون`]}
            marker={{ value: SALARY_RANGE.marketMedian, label: `بازار: ${faDigits(SALARY_RANGE.marketMedian)}م` }}
            max={SALARY_RANGE.max}
            maxLabel={`${faDigits(SALARY_RANGE.max)} میلیون`}
            min={SALARY_RANGE.min}
            minLabel={`${faDigits(SALARY_RANGE.min)} میلیون`}
            onChange={([min, max]) => setDraft((current) => ({ ...current, salary: { ...salary, min, max } }))}
            value={[salary.min, salary.max]}
          />
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 transition-colors duration-500",
              share >= 40 ? "bg-tint-green text-[#1e6e34]" : "bg-tint-yellow text-[#8a5a00]"
            )}
          >
            <TrendingUp aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={2} />
            <p className="text-[12px] leading-[19px] font-medium">
              {share >= 40
                ? `${faDigits(share)}٪ آگهی‌های «${roleLabel}» توی این بازه‌ان؛ شانس تطابقت بالاست`
                : `فقط ${faDigits(share)}٪ آگهی‌های «${roleLabel}» توی این بازه‌ان؛ بازه رو کمی بازتر کن`}
            </p>
          </div>
          <div className="rounded-2xl bg-grouped-soft px-4 py-0.5">
            <ToggleRow
              checked={salary.negotiable}
              onCheckedChange={(negotiable) => setDraft((current) => ({ ...current, salary: { ...salary, negotiable } }))}
              subtitle="کارفرماها پیشنهاد خارج از این بازه هم می‌تونن بدن"
              title="قابل مذاکره"
            />
            <div aria-hidden="true" className="h-px bg-separator" />
            <ToggleRow
              checked={salary.employersOnly}
              icon={<Lock aria-hidden="true" className="size-3.5 text-label-quaternary" strokeWidth={2.2} />}
              onCheckedChange={(employersOnly) =>
                setDraft((current) => ({ ...current, salary: { ...salary, employersOnly } }))
              }
              subtitle="روی پروفایل عمومی‌ات نمایش داده نمی‌شه"
              title="فقط کارفرماها ببینن"
            />
          </div>
          <p className="text-center text-[11px] font-normal text-label-faint">داده‌های بازار نمونه‌ست و فقط برای نمایش طراحیه</p>
        </div>
      ) : null}
    </Sheet>
  )
}
