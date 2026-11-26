"use client"

import { useMemo, useState } from "react"
import { Check, Plus, Search, Star, X } from "lucide-react"

import { Sheet, SheetConfirmButton, Spinner } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import type { ProfileSkillSummary, SeekerProfile } from "@/lib/validations/seeker-profile"
import type { Skill } from "@/lib/validations/skills"
import { MAX_STARRED_SKILLS } from "@/stores/profile-settings-store"
import { showToast } from "@/stores/toast-store"

type SkillsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  selected: ProfileSkillSummary[]
  starredIds: string[]
  catalog: Skill[]
  catalogLoading?: boolean
  onSave: (skillIds: string[], starredIds: string[]) => Promise<SeekerProfile>
}

function matches(skill: Skill, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return skill.name_fa.includes(needle) || skill.name_en.toLowerCase().includes(needle)
}

export function SkillsSheet({
  open,
  onOpenChange,
  selected,
  starredIds,
  catalog,
  catalogLoading,
  onSave,
}: SkillsSheetProps) {
  const [draft, setDraft] = useState<Skill[]>(selected)
  const [starred, setStarred] = useState<string[]>(starredIds)
  const [query, setQuery] = useState("")
  const [saving, setSaving] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  // Start every editing session from the saved skills (reset while rendering, not in an effect).
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(selected)
      setStarred(starredIds.filter((id) => selected.some((skill) => skill.id === id)))
      setQuery("")
    }
  }

  const draftIds = useMemo(() => new Set(draft.map((skill) => skill.id)), [draft])
  const results = useMemo(
    () => catalog.filter((skill) => !draftIds.has(skill.id) && matches(skill, query)).slice(0, query ? 30 : 8),
    [catalog, draftIds, query]
  )
  const isDirty =
    draft.length !== selected.length ||
    draft.some((skill) => !selected.some((item) => item.id === skill.id)) ||
    starred.join() !== starredIds.filter((id) => draftIds.has(id)).join()

  const add = (skill: Skill) => setDraft((current) => [...current, skill])
  const remove = (id: string) => {
    setDraft((current) => current.filter((skill) => skill.id !== id))
    setStarred((current) => current.filter((item) => item !== id))
  }
  const toggleStar = (id: string) => {
    setStarred((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= MAX_STARRED_SKILLS) {
        showToast(`حداکثر ${faDigits(MAX_STARRED_SKILLS)} مهارت ستاره‌دار`, "default", {
          description: "اول ستاره‌ی یکی دیگه رو بردار",
        })
        return current
      }
      return [...current, id]
    })
  }

  const save = async () => {
    if (draft.length === 0) {
      showToast("حداقل یک مهارت انتخاب کن", "destructive")
      return
    }
    setSaving(true)
    try {
      await onSave(
        draft.map((skill) => skill.id),
        starred
      )
      showToast("مهارت‌هات ذخیره شد", "success")
      onOpenChange(false)
    } catch {
      showToast("ذخیره نشد؛ دوباره امتحان کن", "destructive")
    } finally {
      setSaving(false)
    }
  }

  const orderedDraft = [...draft].sort(
    (a, b) => Number(starred.includes(b.id)) - Number(starred.includes(a.id))
  )

  return (
    <Sheet
      onOpenChange={onOpenChange}
      open={open}
      title="مهارت‌ها"
      trailing={
        <SheetConfirmButton disabled={!isDirty} label="ذخیره‌ی مهارت‌ها" loading={saving} onClick={() => void save()}>
          <Check className="size-5" strokeWidth={2.8} />
        </SheetConfirmButton>
      }
    >
      <div className="flex flex-col gap-4">
        <label className="flex h-[42px] items-center gap-2 rounded-[21px] bg-ios-fill px-3 focus-within:ring-2 focus-within:ring-ios-blue/30">
          <Search aria-hidden="true" className="size-[18px] shrink-0 text-label-quaternary" strokeWidth={2.2} />
          <span className="sr-only">جستجوی مهارت</span>
          <input
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-medium text-label caret-ios-blue outline-none placeholder:text-label-quaternary"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی مهارت، مثلاً فروش"
            type="search"
            value={query}
          />
          {query ? (
            <button
              aria-label="پاک کردن جستجو"
              className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-label-faint text-white"
              onClick={() => setQuery("")}
              type="button"
            >
              <X aria-hidden="true" className="size-[11px]" strokeWidth={3} />
            </button>
          ) : null}
        </label>

        <div className="flex items-center justify-between px-0.5">
          <p className="text-[13px] font-semibold whitespace-pre text-label-tertiary">
            مهارت‌های تو{"  •  "}
            {faDigits(draft.length)}
          </p>
          <p className="text-[12px] font-medium text-ios-yellow">
            {faDigits(starred.length)} از {faDigits(MAX_STARRED_SKILLS)} ستاره
          </p>
        </div>

        {draft.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {orderedDraft.map((skill) => {
              const isStarred = starred.includes(skill.id)
              return (
                <li
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl border py-[5px] ps-2 pe-2.5 text-[13px] font-medium text-label transition-colors duration-300",
                    "animate-in fade-in-0 zoom-in-95 duration-300",
                    isStarred ? "border-[#ffe3a3] bg-tint-yellow" : "border-hairline bg-white"
                  )}
                  key={skill.id}
                >
                  <button
                    aria-label={isStarred ? `برداشتن ستاره از ${skill.name_fa}` : `ستاره‌دار کردن ${skill.name_fa}`}
                    aria-pressed={isStarred}
                    className="ios-press inline-flex size-5 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ios-yellow/60"
                    onClick={() => toggleStar(skill.id)}
                    type="button"
                  >
                    <Star
                      aria-hidden="true"
                      className={cn(
                        "size-4 transition-[color,fill,scale] duration-300 ease-ios-spring",
                        isStarred ? "scale-110 fill-ios-yellow text-ios-yellow" : "fill-transparent text-label-faint"
                      )}
                      strokeWidth={isStarred ? 0 : 2}
                    />
                  </button>
                  {skill.name_fa}
                  <button
                    aria-label={`حذف ${skill.name_fa}`}
                    className="inline-flex size-5 items-center justify-center rounded-full text-label-quaternary outline-none hover:bg-black/5 hover:text-label focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                    onClick={() => remove(skill.id)}
                    type="button"
                  >
                    <X aria-hidden="true" className="size-[13px]" strokeWidth={2.6} />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="rounded-2xl bg-grouped-soft px-4 py-5 text-center text-[13px] font-normal text-label-tertiary">
            هنوز مهارتی انتخاب نکردی. از فهرست پایین اضافه کن.
          </p>
        )}
        <p className="-mt-1 px-0.5 text-[11px] font-normal text-label-quaternary">
          مهارت‌های ستاره‌دار رو کارفرما اول از همه می‌بینه
        </p>

        <p className="px-0.5 text-[13px] font-semibold text-label-tertiary">
          {query.trim() ? `نتایج برای «${query.trim()}»` : "پیشنهادها"}
        </p>
        <div className="rounded-2xl bg-grouped-soft px-3.5">
          {catalogLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-[13px] font-normal text-label-tertiary">
              <Spinner className="size-4" />
              در حال بارگذاری مهارت‌ها…
            </div>
          ) : results.length === 0 ? (
            <div className="py-7 text-center">
              <p className="text-[14px] font-medium text-label">
                {query.trim() ? `مهارتی با «${query.trim()}» پیدا نشد` : "همه‌ی مهارت‌ها رو انتخاب کردی"}
              </p>
              <p className="mt-1 text-[12px] font-normal text-label-quaternary">
                مهارت‌ها از فهرست ثابت پلتفرم انتخاب می‌شن؛ اسم دیگه‌ای امتحان کن.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-separator">
              {results.map((skill) => (
                <li key={skill.id}>
                  <button
                    className="relative flex w-full items-center justify-between gap-3 py-[11px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-3.5 before:transition-colors active:before:bg-black/[0.05] hover:before:bg-black/[0.02] focus-visible:before:bg-ios-blue/[0.06]"
                    onClick={() => add(skill)}
                    type="button"
                  >
                    <span className="flex flex-col gap-px">
                      <span className="text-[15px] font-medium text-label">{skill.name_fa}</span>
                      <span className="text-[11px] font-normal text-label-quaternary" dir="ltr">
                        {skill.name_en}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-tint-blue text-ios-blue"
                    >
                      <Plus className="size-[15px]" strokeWidth={2.6} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Sheet>
  )
}
