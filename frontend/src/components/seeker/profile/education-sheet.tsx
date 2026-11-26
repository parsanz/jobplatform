"use client"

import { useMemo, useState } from "react"
import { Check, Trash2 } from "lucide-react"

import { ConfirmPopover } from "@/components/ios/confirm-popover"
import { Expand, FormDivider, FormGroup, OptionRow, TextField, ToggleRow, ValueRow } from "@/components/ios/form"
import { YearPicker } from "@/components/ios/month-year-picker"
import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { currentYearMonth } from "@/lib/format/jalali"
import { showToast } from "@/stores/toast-store"

import { DEGREE_LEVELS, type DegreeLevel, type EducationItem } from "./types"

type EducationSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: EducationItem | null
  onSave: (item: EducationItem) => Promise<void>
  onDelete: (item: EducationItem) => Promise<void>
}

type Draft = {
  level: DegreeLevel
  field: string
  school: string
  startYear: number
  endYear: number
  studying: boolean
}

export function EducationSheet({ open, onOpenChange, item, onSave, onDelete }: EducationSheetProps) {
  const thisYear = useMemo(() => currentYearMonth().year, [])
  const initial = (): Draft =>
    item
      ? {
          level: item.level,
          field: item.field,
          school: item.school,
          startYear: item.startYear,
          endYear: item.endYear ?? thisYear,
          studying: item.endYear === null,
        }
      : { level: "کارشناسی", field: "", school: "", startYear: thisYear - 4, endYear: thisYear, studying: false }

  const [draft, setDraft] = useState<Draft>(initial)
  const [errors, setErrors] = useState<{ field?: string; school?: string; years?: string }>({})
  const [picker, setPicker] = useState<"level" | "start" | "end" | null>(null)
  const [saving, setSaving] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(initial())
      setErrors({})
      setPicker(null)
    }
  }

  const update = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }))
    setErrors({})
  }
  const toggle = (name: "level" | "start" | "end") => setPicker((current) => (current === name ? null : name))

  const save = async () => {
    const found: typeof errors = {}
    if (!draft.field.trim()) found.field = "رشته‌ی تحصیلی رو وارد کن"
    if (!draft.school.trim()) found.school = "اسم دانشگاه یا موسسه رو وارد کن"
    if (!draft.studying && draft.endYear < draft.startYear) found.years = "سال پایان باید بعد از سال شروع باشه"
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      await onSave({
        id: item?.id ?? crypto.randomUUID(),
        level: draft.level,
        field: draft.field.trim(),
        school: draft.school.trim(),
        startYear: draft.startYear,
        endYear: draft.studying ? null : draft.endYear,
      })
      showToast(item ? "تغییرات ذخیره شد" : "تحصیلات اضافه شد", "success")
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
      title={item ? "ویرایش تحصیلات" : "تحصیلات جدید"}
      tone="grouped"
      trailing={
        <SheetConfirmButton label="ذخیره" loading={saving} onClick={() => void save()}>
          <Check className="size-5" strokeWidth={2.6} />
        </SheetConfirmButton>
      }
    >
      <div className="flex flex-col gap-5">
        <FormGroup title="مدرک">
          <ValueRow expanded={picker === "level"} onClick={() => toggle("level")} title="مقطع" value={draft.level} />
          <Expand open={picker === "level"}>
            <div className="divide-y divide-separator pb-1" role="listbox">
              {DEGREE_LEVELS.map((level) => (
                <OptionRow
                  key={level}
                  label={level}
                  onSelect={() => {
                    update({ level })
                    setPicker(null)
                  }}
                  selected={draft.level === level}
                />
              ))}
            </div>
          </Expand>
          <FormDivider />
          <TextField
            error={errors.field}
            label="رشته"
            onChange={(event) => update({ field: event.target.value })}
            placeholder="مثلاً مدیریت بازرگانی"
            value={draft.field}
          />
          <FormDivider />
          <TextField
            error={errors.school}
            label="دانشگاه یا موسسه"
            onChange={(event) => update({ school: event.target.value })}
            placeholder="مثلاً دانشکده‌ی مدیریت"
            value={draft.school}
          />
        </FormGroup>

        <FormGroup footer={errors.years ? <span className="text-ios-red">{errors.years}</span> : undefined} title="زمان">
          <ToggleRow
            checked={draft.studying}
            onCheckedChange={(studying) => {
              update({ studying })
              if (studying && picker === "end") setPicker(null)
            }}
            title="هنوز در حال تحصیلم"
          />
          <FormDivider />
          <ValueRow expanded={picker === "start"} onClick={() => toggle("start")} title="سال شروع" value={faDigits(draft.startYear)} />
          <Expand open={picker === "start"}>
            <YearPicker max={thisYear} min={thisYear - 45} onChange={(startYear) => update({ startYear })} value={draft.startYear} />
          </Expand>
          <FormDivider />
          <ValueRow
            disabled={draft.studying}
            expanded={picker === "end"}
            onClick={() => toggle("end")}
            title="سال پایان"
            value={draft.studying ? "در حال تحصیل" : faDigits(draft.endYear)}
          />
          <Expand open={picker === "end" && !draft.studying}>
            <YearPicker max={thisYear + 6} min={draft.startYear} onChange={(endYear) => update({ endYear })} value={draft.endYear} />
          </Expand>
        </FormGroup>

        {item ? (
          <ConfirmPopover
            actionLabel="حذف تحصیلات"
            description={`«${item.level} ${item.field}» از پروفایلت پاک می‌شه.`}
            onConfirm={() => void onDelete(item).then(() => onOpenChange(false))}
            title="این مدرک حذف بشه؟"
          >
            <button
              className="ios-press flex h-[50px] w-full items-center justify-center gap-1.5 rounded-full bg-white text-[15px] font-medium text-ios-red shadow-ios-card outline-none hover:bg-white/80 focus-visible:ring-4 focus-visible:ring-ios-red/20"
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-[18px]" strokeWidth={2} />
              حذف این مدرک
            </button>
          </ConfirmPopover>
        ) : null}
      </div>
    </Sheet>
  )
}
