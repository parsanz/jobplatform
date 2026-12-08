"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Check, ChevronLeft, ChevronRight, Lock, Pencil, Plus, Sparkles, Upload, UserRound } from "lucide-react"

import { chipClasses } from "@/components/ios/chip"
import { FormDivider, RoundCheck } from "@/components/ios/form"
import { IosButton } from "@/components/ios/ios-button"
import { IosSwitch } from "@/components/ios/ios-switch"
import { ProgressRing } from "@/components/ios/progress-ring"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { CompanyMark, Dot } from "@/components/company/company-ui"
import { faDigits, faFileSize } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { COVER_SUGGESTION, EXPECTED_SALARY, JOB, RESUMES, START_OPTIONS } from "./job-data"
import { nowTime, useJobPreviewStore } from "./job-store"

type SheetBaseProps = { open: boolean; onOpenChange: (open: boolean) => void }

const MESSAGE_MAX = 300
const MAX_RESUME_BYTES = 5 * 1024 * 1024

/* ------------------------------------------------------------------ shared */

/** Skills with the ones the seeker added from the match sheet, and the match percent. */
export function useMatch() {
  const added = useJobPreviewStore((state) => state.addedSkills)
  const skills = JOB.skills.map((skill) => (added.includes(skill.name) ? { ...skill, has: true, added: true } : skill))
  const has = skills.filter((skill) => skill.has).length
  const percent = Math.round((has / skills.length) * 100)
  return { skills, has, total: skills.length, percent, missing: skills.filter((skill) => !skill.has) }
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return <p className="px-2 text-[13px] leading-5 font-semibold text-label-tertiary">{children}</p>
}

function GrayGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-[18px] bg-grouped px-4 py-0.5", className)}>{children}</div>
}

/** Picks a PDF up to 5 MB; returns its name and size or shows why it was rejected. */
function useResumePicker(onPicked: (file: { name: string; size: string }) => void) {
  const inputRef = useRef<HTMLInputElement>(null)
  const input = (
    <input
      accept="application/pdf,.pdf"
      className="sr-only"
      onChange={(event) => {
        const file = event.target.files?.[0]
        event.target.value = ""
        if (!file) return
        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
        if (!isPdf) {
          showToast("فقط فایل PDF قبول می‌شه", "destructive", { description: "فایلت رو به PDF تبدیل کن و دوباره انتخاب کن" })
          return
        }
        if (file.size > MAX_RESUME_BYTES) {
          showToast("حجم فایل بیشتر از ۵ مگابایته", "destructive", { description: "یه نسخه‌ی سبک‌تر انتخاب کن" })
          return
        }
        onPicked({ name: file.name, size: faFileSize(file.size) })
      }}
      ref={inputRef}
      tabIndex={-1}
      type="file"
    />
  )
  return { input, open: () => inputRef.current?.click() }
}

/* ------------------------------------------------------------------- Apply */

type Answers = { experience: "yes" | "no" | null; start: (typeof START_OPTIONS)[number] | null }

export function ApplySheet({ open, onOpenChange, onSent }: SheetBaseProps & { onSent: () => void }) {
  const uploaded = useJobPreviewStore((state) => state.uploadedResume)
  const setUploaded = useJobPreviewStore((state) => state.setUploadedResume)
  const apply = useJobPreviewStore((state) => state.apply)

  const [step, setStep] = useState<1 | 2>(1)
  const [resume, setResume] = useState("cv")
  const [message, setMessage] = useState("")
  const [writing, setWriting] = useState(false)
  const [showPhone, setShowPhone] = useState(true)
  const [answers, setAnswers] = useState<Answers>({ experience: null, start: null })
  const [sending, setSending] = useState(false)
  const [syncedOpen, setSyncedOpen] = useState(open)

  // Every time the sheet opens, start from step 1 with the newest file preselected.
  if (open !== syncedOpen) {
    setSyncedOpen(open)
    if (open) {
      setStep(1)
      setResume(uploaded ? "uploaded" : "cv")
      setSending(false)
    }
  }

  const picker = useResumePicker((file) => {
    setUploaded(file)
    setResume("uploaded")
    showToast("رزومه اضافه شد", "success", { description: file.name })
  })

  // "Help me write": type the suggestion in, like a keyboard would.
  const typing = useRef<number | null>(null)
  useEffect(() => () => (typing.current ? window.clearInterval(typing.current) : undefined), [])
  const writeForMe = () => {
    if (typing.current) window.clearInterval(typing.current)
    setWriting(true)
    let index = 0
    typing.current = window.setInterval(() => {
      index += 3
      setMessage(COVER_SUGGESTION.slice(0, index))
      if (index >= COVER_SUGGESTION.length) {
        window.clearInterval(typing.current!)
        typing.current = null
        setWriting(false)
      }
    }, 24)
  }

  const options = [
    ...(uploaded
      ? [{ id: "uploaded", kind: "file" as const, title: uploaded.name, meta: `${uploaded.size}  •  همین الان` }]
      : []),
    ...RESUMES,
  ]
  const answered = answers.experience !== null && answers.start !== null

  const submit = () => {
    setSending(true)
    window.setTimeout(() => {
      apply(nowTime())
      onOpenChange(false)
      onSent()
    }, 1000)
  }

  const backButton = (
    <button
      aria-label="مرحله‌ی قبل"
      className="ios-press ios-glass inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/70 text-label shadow-ios-raised outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-ios-blue/25"
      onClick={() => setStep(1)}
      type="button"
    >
      <ChevronRight aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
    </button>
  )

  return (
    <Sheet
      closeSide={step === 1 ? "end" : "none"}
      footer={
        step === 1 ? (
          <IosButton className="w-full" onClick={() => setStep(2)} size="lg">
            ادامه
          </IosButton>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <IosButton aria-busy={sending} className="w-full" disabled={!answered || sending} onClick={submit} size="lg">
              {sending ? <Spinner className="size-5 text-white" /> : "ارسال رزومه"}
            </IosButton>
            <p className="px-2 text-center text-[12px] leading-[19px] font-normal text-label-quaternary" aria-live="polite">
              {answered
                ? `با ارسال، رزومه و پاسخ‌هات برای ${JOB.company.name} فرستاده می‌شه`
                : "به سؤال‌های ۱ و ۲ جواب بده تا بفرستیم"}
            </p>
          </div>
        )
      }
      leading={step === 2 ? backButton : undefined}
      onOpenChange={onOpenChange}
      open={open}
      subtitle={step === 1 ? "مرحله‌ی ۱ از ۲" : "مرحله‌ی ۲ از ۲"}
      title={step === 1 ? "ارسال رزومه" : "سؤال‌های کارفرما"}
    >
      {step === 1 ? (
        <div className="flex flex-col gap-4 animate-in fade-in-0 duration-300" key="step-1">
          <div className="flex items-center gap-3 px-2 py-1">
            <CompanyMark name={JOB.company.name} radius={13} size={44} />
            <div className="min-w-0">
              <p className="truncate text-[15px] leading-[23px] font-semibold text-label">{JOB.title}</p>
              <p className="flex items-center gap-1.5 text-[12px] leading-[19px] font-normal text-label-quaternary">
                {JOB.company.name}
                <Dot />
                {JOB.location}
              </p>
            </div>
          </div>

          <GroupTitle>کدوم رزومه رو بفرستیم؟</GroupTitle>
          <GrayGroup>
            <div aria-label="رزومه‌ای که فرستاده می‌شه" role="radiogroup">
              {options.map((option, index) => (
                <div key={option.id}>
                  {index > 0 ? <div aria-hidden="true" className="h-px bg-[#e5e5ea]" /> : null}
                  <button
                    aria-checked={resume === option.id}
                    className="flex w-full items-center gap-2.5 py-3 text-start outline-none focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                    onClick={() => setResume(option.id)}
                    role="radio"
                    type="button"
                  >
                    {option.kind === "file" ? (
                      <img alt="" className="h-[30px] w-[26px] shrink-0" src="/figma/profile/pdf-3d.svg" />
                    ) : (
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-tint-blue text-ios-blue">
                        <UserRound aria-hidden="true" className="size-[17px]" strokeWidth={1.9} />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={cn(
                            "truncate text-[14px] leading-[22px] font-medium text-label",
                            option.kind === "file" && "font-sans",
                          )}
                          dir={option.kind === "file" ? "ltr" : undefined}
                        >
                          {option.title}
                        </span>
                        {"recommended" in option && option.recommended ? (
                          <span className="inline-flex shrink-0 rounded-[8px] bg-tint-green px-[7px] pt-0.5 pb-[3px] text-[10px] leading-[15px] font-medium text-[#248a3d]">
                            پیشنهادی
                          </span>
                        ) : null}
                      </span>
                      <span className="text-[12px] leading-[19px] font-normal text-label-quaternary">{option.meta}</span>
                    </span>
                    <RoundCheck checked={resume === option.id} />
                  </button>
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="h-px bg-[#e5e5ea]" />
            <button
              className="flex w-full items-center gap-2 py-[13px] text-[14px] leading-[22px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={picker.open}
              type="button"
            >
              <Upload aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
              آپلود یه فایل دیگه
            </button>
            {picker.input}
          </GrayGroup>

          <GroupTitle>یه پیام کوتاه به کارفرما (اختیاری)</GroupTitle>
          <label className="flex flex-col gap-2.5 rounded-[18px] bg-grouped px-4 py-3">
            <span className="sr-only">پیام به کارفرما</span>
            <textarea
              className="block min-h-12 w-full resize-none bg-transparent text-[15px] leading-6 font-normal text-label caret-ios-blue outline-none [field-sizing:content] placeholder:text-[#c7c7cc]"
              maxLength={MESSAGE_MAX}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="مثلاً چرا این شغل برات جذابه…"
              readOnly={writing}
              value={message}
            />
            <span className="flex items-center justify-between gap-3">
              <button
                className="ios-press inline-flex h-8 items-center gap-[5px] rounded-[14px] bg-[#f1eeff] px-2.5 text-[12px] font-medium text-[#6e56cf] outline-none focus-visible:ring-2 focus-visible:ring-[#6e56cf]/40 disabled:opacity-60"
                disabled={writing}
                onClick={(event) => {
                  event.preventDefault()
                  writeForMe()
                }}
                type="button"
              >
                {writing ? (
                  <Spinner className="size-[13px]" />
                ) : (
                  <Sparkles aria-hidden="true" className="size-[13px]" strokeWidth={2} />
                )}
                {writing ? "در حال نوشتن…" : message ? "یه نسخه‌ی دیگه بنویس" : "کمکم کن بنویسم"}
              </button>
              <span className="text-[11px] leading-[17px] font-normal text-label-faint" dir="ltr">
                {faDigits(message.length)} / {faDigits(MESSAGE_MAX)}
              </span>
            </span>
          </label>

          <div className="flex items-center justify-between gap-3 rounded-[18px] bg-grouped px-4 py-3">
            <span className="flex flex-col">
              <span className="text-[15px] leading-[23px] font-medium text-label" id="apply-phone">
                شماره‌م رو نشون بده
              </span>
              <span className="text-[12px] leading-[19px] font-normal text-label-quaternary">
                کارفرما می‌تونه مستقیم تماس بگیره
              </span>
            </span>
            <IosSwitch aria-labelledby="apply-phone" checked={showPhone} onCheckedChange={setShowPhone} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 animate-in fade-in-0 slide-in-from-left-3 duration-300" key="step-2">
          <div
            aria-label="پیشرفت ارسال"
            aria-valuemax={2}
            aria-valuemin={0}
            aria-valuenow={answered ? 2 : 1}
            className="h-1 overflow-hidden rounded-full bg-ios-fill-strong"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-ios-blue transition-[width] duration-500 ease-ios"
              style={{ width: answered ? "100%" : "75%" }}
            />
          </div>

          <fieldset className="flex flex-col gap-2.5 rounded-[20px] bg-grouped px-4 pt-3.5 pb-4">
            <legend className="float-start w-full text-[15px] leading-6 font-medium text-label">
              ۱. سابقه‌ی کار در فروش پوشاک داری؟
            </legend>
            <SegmentedControl<"yes" | "no">
              label="سابقه‌ی کار در فروش پوشاک"
              onValueChange={(experience) => setAnswers((current) => ({ ...current, experience }))}
              options={[
                { value: "yes", label: "بله" },
                { value: "no", label: "نه" },
              ]}
              value={answers.experience}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-2.5 rounded-[20px] bg-grouped px-4 pt-3.5 pb-4">
            <legend className="float-start w-full text-[15px] leading-6 font-medium text-label">
              ۲. از کی می‌تونی شروع کنی؟
            </legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="زمان شروع">
              {START_OPTIONS.map((option) => (
                <button
                  aria-checked={answers.start === option}
                  className={chipClasses(answers.start === option)}
                  key={option}
                  onClick={() => setAnswers((current) => ({ ...current, start: option }))}
                  role="radio"
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2.5 rounded-[20px] bg-grouped px-4 pt-3.5 pb-4">
            <div>
              <p className="text-[15px] leading-6 font-medium text-label">۳. حقوق درخواستی‌ت چقدره؟</p>
              <p className="mt-2.5 text-[12px] leading-[19px] font-normal text-label-quaternary">
                از پروفایلت پر شد؛ فقط همین کارفرما می‌بینه
              </p>
            </div>
            <div className="flex h-[46px] items-center justify-between rounded-[14px] bg-white px-3.5">
              <span className="text-[15px] leading-[23px] font-medium text-label">{EXPECTED_SALARY}</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-normal text-label-quaternary">
                <Lock aria-hidden="true" className="size-3.5" strokeWidth={2} />
                خصوصی
              </span>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}

/* -------------------------------------------------------------- No resume */

export function NoResumeSheet({ open, onOpenChange, onResumeReady }: SheetBaseProps & { onResumeReady: () => void }) {
  const setUploaded = useJobPreviewStore((state) => state.setUploadedResume)
  const picker = useResumePicker((file) => {
    setUploaded(file)
    onOpenChange(false)
    showToast("رزومه اضافه شد", "success", { description: file.name })
    // let this sheet finish closing before the apply sheet slides up
    window.setTimeout(onResumeReady, 320)
  })

  const optionClass =
    "ios-press flex w-full items-center gap-3 rounded-[20px] px-4 py-3.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"

  return (
    <Sheet closeSide="end" onOpenChange={onOpenChange} open={open} title="اول یه رزومه لازمه">
      <div className="flex flex-col gap-4">
        <p className="px-2 text-center text-[14px] leading-[22px] font-normal text-label-tertiary">
          برای ارسال به {JOB.company.name} یکی از این راه‌ها رو انتخاب کن
        </p>

        <Link className={cn(optionClass, "bg-tint-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]")} href="/preview/profile">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-white text-ios-blue">
            <UserRound aria-hidden="true" className="size-5" strokeWidth={1.9} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="flex items-center gap-1.5">
              <span className="text-[15px] leading-[23px] font-semibold text-label">ارسال با پروفایل جابینو</span>
              <span className="rounded-[8px] bg-white px-[7px] pt-0.5 pb-[3px] text-[10px] leading-[15px] font-medium text-[#0062cc]">
                سریع‌ترین
              </span>
            </span>
            <span className="text-[12px] leading-[19px] font-normal text-label-tertiary">
              پروفایلت ۷۰٪ کامله؛ ۲ مورد تا ارسال
            </span>
          </span>
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
        </Link>

        <button className={cn(optionClass, "bg-grouped hover:bg-[#ebebf0]")} onClick={picker.open} type="button">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-white text-label">
            <Upload aria-hidden="true" className="size-5" strokeWidth={1.9} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="text-[15px] leading-[23px] font-semibold text-label">آپلود فایل رزومه</span>
            <span className="text-[12px] leading-[19px] font-normal text-label-tertiary">فقط PDF، تا ۵ مگابایت</span>
          </span>
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
        </button>
        {picker.input}

        <button
          className={cn(optionClass, "bg-grouped hover:bg-[#ebebf0]")}
          onClick={() => showToast("رزومه‌ساز به‌زودی میاد", "default", { description: "فعلاً با پروفایل جابینو بفرست" })}
          type="button"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#f1eeff] text-[#6e56cf]">
            <Pencil aria-hidden="true" className="size-5" strokeWidth={1.9} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="text-[15px] leading-[23px] font-semibold text-label">ساختن با رزومه‌ساز</span>
            <span className="text-[12px] leading-[19px] font-normal text-label-tertiary">حدود ۵ دقیقه، با کمک هوش مصنوعی</span>
          </span>
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
        </button>

        <p className="px-2 text-center text-[12px] leading-[19px] font-normal text-label-quaternary">
          آگهی برات ذخیره می‌شه تا بعداً راحت پیداش کنی
        </p>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ Match */

function StatusDot({ has }: { has: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-[22px] shrink-0 items-center justify-center rounded-full",
        has ? "bg-tint-green text-[#248a3d]" : "bg-white text-label-quaternary",
      )}
    >
      {has ? <Check className="size-3" strokeWidth={2.8} /> : <Plus className="size-3" strokeWidth={2.4} />}
    </span>
  )
}

function MatchRow({ title, detail, has, action }: { title: string; detail?: string; has: boolean; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 py-[11px]">
      <StatusDot has={has} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[14px] leading-[21px] font-medium text-label">{title}</span>
        {detail ? <span className="text-[12px] leading-[18px] font-normal text-label-quaternary">{detail}</span> : null}
      </span>
      {action ?? <span className="shrink-0 text-[12px] font-normal text-[#248a3d]">{has ? "داری" : "نداری"}</span>}
    </div>
  )
}

export function MatchSheet({
  open,
  onOpenChange,
  onApply,
}: SheetBaseProps & {
  /** Hidden when the seeker can't apply (already applied / closed). */
  onApply?: () => void
}) {
  const { skills } = useMatch()
  const addSkill = useJobPreviewStore((state) => state.addSkill)
  const removeSkill = useJobPreviewStore((state) => state.removeSkill)

  const total = skills.length + JOB.conditions.length
  const met = skills.filter((skill) => skill.has).length + JOB.conditions.length
  const missing = total - met
  const percent = Math.round((skills.filter((skill) => skill.has).length / skills.length) * 100)

  return (
    <Sheet
      closeSide="end"
      footer={
        onApply ? (
          <IosButton
            className="w-full"
            onClick={() => {
              onOpenChange(false)
              window.setTimeout(onApply, 320)
            }}
            size="lg"
          >
            ارسال رزومه
          </IosButton>
        ) : undefined
      }
      onOpenChange={onOpenChange}
      open={open}
      title="چقدر به این شغل می‌خوری؟"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3.5 rounded-[22px] bg-[#eef4ff] px-4 py-3.5">
          <ProgressRing color="var(--ios-green)" label={`${faDigits(percent)}٪ تطابق`} size={58} value={percent} />
          <div className="min-w-0">
            <p className="text-[16px] leading-[25px] font-semibold text-label">
              {faDigits(met)} از {faDigits(total)} شرط رو داری
            </p>
            <p className="mt-0.5 text-[12px] leading-[19px] font-normal text-label-tertiary">
              {missing === 0
                ? "همه‌ی شرط‌ها رو داری؛ با خیال راحت بفرست"
                : `مهم‌ترین شرط‌ها رو داری؛ ${missing === 1 ? "یه" : faDigits(missing)} مهارت کم داری`}
            </p>
          </div>
        </div>

        <section aria-label="مهارت‌ها" className="flex flex-col gap-1.5">
          <GroupTitle>مهارت‌ها</GroupTitle>
          <GrayGroup>
            {skills.map((skill, index) => (
              <div key={skill.name}>
                {index > 0 ? <div aria-hidden="true" className="h-px bg-[#e5e5ea]" /> : null}
                <MatchRow
                  action={
                    !skill.has ? (
                      <IosButton
                        className="h-8 rounded-2xl px-3.5 text-[13px]"
                        onClick={() => {
                          addSkill(skill.name)
                          showToast(`«${skill.name}» به مهارت‌هات اضافه شد`, "success", {
                            description: "تطابقت با این آگهی بیشتر شد",
                            action: { label: "برگردون", onClick: () => removeSkill(skill.name) },
                          })
                        }}
                        size="xs"
                        variant="gray"
                      >
                        افزودن
                      </IosButton>
                    ) : "added" in skill && skill.added ? (
                      <span className="shrink-0 text-[12px] font-normal text-[#248a3d]">اضافه شد</span>
                    ) : undefined
                  }
                  detail={"added" in skill && skill.added ? "همین الان به پروفایلت اضافه شد" : skill.detail}
                  has={skill.has}
                  title={skill.name}
                />
              </div>
            ))}
          </GrayGroup>
        </section>

        <section aria-label="شرایط" className="flex flex-col gap-1.5">
          <GroupTitle>شرایط</GroupTitle>
          <GrayGroup>
            {JOB.conditions.map((condition, index) => (
              <div key={condition.title}>
                {index > 0 ? <FormDivider /> : null}
                <MatchRow detail={condition.detail} has title={condition.title} />
              </div>
            ))}
          </GrayGroup>
        </section>

        <p className="px-2 text-center text-[12px] leading-[19px] font-normal text-label-quaternary">
          تطابق بر اساس پروفایلت حساب می‌شه و فقط خودت می‌بینیش
        </p>
      </div>
    </Sheet>
  )
}
