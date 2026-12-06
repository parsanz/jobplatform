"use client"

import { useEffect, useMemo, useState } from "react"

import { Chip } from "@/components/ios/chip"
import { FormDivider, FormGroup, ToggleRow } from "@/components/ios/form"
import { IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { employmentTypes } from "@/lib/validations/job-create"
import { cn } from "@/lib/utils"

import { CITIES, EMPTY_FILTERS, EXPERIENCE_LABELS, POSTED_LABELS, SALARY_STEPS, SORT_LABELS, TYPE_LABELS } from "./filters"
import type { ExperienceLevel, JobFilters, JobListing, JobSort, JobsCapabilities, PostedWithin } from "./types"

/** Choice capsule inside white grouped cards (gray when idle, blue tint when chosen). */
export function ChoiceChip(props: { selected: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return <Chip surface="gray" {...props} />
}

/** Airbnb-style price histogram: bars at or above the chosen minimum light up. */
function SalaryHistogram({ salaries, min }: { salaries: number[]; min: number }) {
  const buckets = useMemo(() => {
    const edges = [0, 10, 15, 20, 25, 30, 40, 50, 60, 80]
    const counts = edges.map((edge, index) => {
      const next = edges[index + 1] ?? Infinity
      return salaries.filter((value) => value >= edge && value < next).length
    })
    const peak = Math.max(1, ...counts)
    return edges.map((edge, index) => ({
      edge,
      height: 14 + (counts[index] / peak) * 58,
    }))
  }, [salaries])

  return (
    <div aria-hidden="true" className="flex h-[76px] items-end gap-[5px] px-0.5 pt-1">
      {buckets.map((bucket) => (
        <span
          className={cn(
            "flex-1 rounded-t-[6px] rounded-b-[2px] transition-[background-color,height] duration-500 ease-ios",
            bucket.edge + 5 > min ? "bg-[#9fc5ff]" : "bg-[#ececf1]",
          )}
          key={bucket.edge}
          style={{ height: bucket.height }}
        />
      ))}
    </div>
  )
}

type FilterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: JobFilters
  capabilities: JobsCapabilities
  /** All listings for the current keyword, used for live counts and the salary chart. */
  pool: JobListing[]
  countFor: (filters: JobFilters) => number
  onApply: (filters: JobFilters) => void
}

export function FilterSheet({ open, onOpenChange, value, capabilities, pool, countFor, onApply }: FilterSheetProps) {
  const [draft, setDraft] = useState(value)
  useEffect(() => {
    if (open) setDraft(value)
  }, [open, value])

  const count = countFor(draft)
  const salaries = useMemo(() => pool.flatMap((job) => (job.salary ? [job.salary.max] : [])), [pool])
  const patch = (next: Partial<JobFilters>) => setDraft((current) => ({ ...current, ...next }))
  const dirty = JSON.stringify({ ...draft, q: "" }) !== JSON.stringify({ ...EMPTY_FILTERS, q: "" })

  const sortOptions = (Object.keys(SORT_LABELS) as JobSort[])
    .filter((key) => key !== "salary" || capabilities.salary)
    .map((key) => ({ value: key, label: SORT_LABELS[key] }))

  return (
    <Sheet
      footer={
        <div className="flex items-center gap-2.5">
          <IosButton
            className="w-[112px]"
            disabled={!dirty}
            onClick={() => setDraft({ ...EMPTY_FILTERS, q: draft.q })}
            size="lg"
            variant="gray"
          >
            پاک کردن
          </IosButton>
          <IosButton
            className="flex-1"
            disabled={count === 0}
            onClick={() => {
              onApply(draft)
              onOpenChange(false)
            }}
            size="lg"
          >
            <span aria-live="polite" key={count} className="animate-in fade-in-0 duration-300">
              {count === 0 ? "آگهی‌ای پیدا نشد" : `نمایش ${faDigits(count)} آگهی`}
            </span>
          </IosButton>
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="فیلترها"
      tone="grouped"
    >
      <div className="flex flex-col gap-6 px-1">
        <FormGroup title="مرتب‌سازی" cardClassName="bg-transparent p-0 shadow-none">
          <SegmentedControl
            label="مرتب‌سازی"
            onValueChange={(sort) => patch({ sort })}
            options={sortOptions}
            value={draft.sort}
          />
        </FormGroup>

        <FormGroup title="شهر" cardClassName="px-3 py-3">
          <div className="flex flex-wrap gap-2">
            <ChoiceChip onClick={() => patch({ city: "" })} selected={!draft.city}>
              همه‌ی شهرها
            </ChoiceChip>
            {CITIES.map((city) => (
              <ChoiceChip
                key={city}
                onClick={() => patch({ city: draft.city === city ? "" : city })}
                selected={draft.city === city}
              >
                {city}
              </ChoiceChip>
            ))}
          </div>
        </FormGroup>

        <FormGroup title="نوع همکاری">
          <div className="flex flex-wrap gap-2 py-3">
            {employmentTypes.map((type) => {
              const on = draft.types.includes(type)
              return (
                <ChoiceChip
                  key={type}
                  onClick={() =>
                    patch({
                      types: on ? draft.types.filter((item) => item !== type) : [...draft.types, type],
                    })
                  }
                  selected={on}
                >
                  {TYPE_LABELS[type]}
                </ChoiceChip>
              )
            })}
          </div>
          <FormDivider />
          <ToggleRow
            checked={draft.remote}
            onCheckedChange={(remote) => patch({ remote })}
            subtitle="کارهایی که از خونه هم می‌شه انجام داد"
            title="دورکاری"
          />
        </FormGroup>

        {capabilities.salary ? (
          <FormGroup
            aside={
              <span className="text-[13px] font-medium text-label">
                {draft.salaryMin ? `از ${faDigits(draft.salaryMin)} میلیون تومان` : "همه‌ی حقوق‌ها"}
              </span>
            }
            footer="آگهی‌هایی که حقوقشون توافقیه هم نشون داده می‌شن، مگه اینکه خاموشش کنی."
            title="حقوق ماهانه"
          >
            <div className="pt-3">
              <SalaryHistogram min={draft.salaryMin} salaries={salaries} />
              <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {SALARY_STEPS.map((step) => (
                  <ChoiceChip key={step} onClick={() => patch({ salaryMin: step })} selected={draft.salaryMin === step}>
                    {step ? `${faDigits(step)}+` : "همه"}
                  </ChoiceChip>
                ))}
              </div>
            </div>
            <FormDivider />
            <ToggleRow
              checked={draft.salaryOnly}
              onCheckedChange={(salaryOnly) => patch({ salaryOnly })}
              title="فقط آگهی‌های با حقوق مشخص"
            />
          </FormGroup>
        ) : null}

        {capabilities.experience ? (
          <FormGroup title="سابقه‌ی کار" cardClassName="px-3 py-3">
            <div className="flex flex-wrap gap-2">
              <ChoiceChip onClick={() => patch({ experience: null })} selected={!draft.experience}>
                مهم نیست
              </ChoiceChip>
              {(Object.keys(EXPERIENCE_LABELS) as ExperienceLevel[]).map((level) => (
                <ChoiceChip
                  key={level}
                  onClick={() =>
                    patch({
                      experience: draft.experience === level ? null : level,
                    })
                  }
                  selected={draft.experience === level}
                >
                  {EXPERIENCE_LABELS[level]}
                </ChoiceChip>
              ))}
            </div>
          </FormGroup>
        ) : null}

        <FormGroup title="زمان انتشار" cardClassName="px-3 py-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(POSTED_LABELS) as PostedWithin[]).map((key) => (
              <ChoiceChip key={key} onClick={() => patch({ posted: key })} selected={draft.posted === key}>
                {key === "any" ? "هر زمان" : `${POSTED_LABELS[key]} اخیر`}
              </ChoiceChip>
            ))}
          </div>
        </FormGroup>
      </div>
    </Sheet>
  )
}
