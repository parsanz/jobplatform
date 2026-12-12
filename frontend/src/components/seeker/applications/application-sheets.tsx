"use client"

import { useEffect, useRef, useState } from "react"
import { Lightbulb, Mic } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { INVITE, RESCHEDULE_DAYS, RESCHEDULE_SLOTS, REVIEW } from "./applications-data"
import { useApplicationsStore } from "./applications-store"
import { Eyebrow, Reason, TextLink } from "./applications-ui"

/** Fake network wait so buttons show their loading state like the real thing. */
function useSending() {
  const [sending, setSending] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = (done: () => void, ms = 750) => {
    setSending(true)
    timer.current = window.setTimeout(() => {
      setSending(false)
      done()
    }, ms)
  }
  return [sending, run] as const
}

/* ------------------------------------------------------------ follow-up */

type Tone = "friendly" | "formal" | "short"
const DRAFTS: Record<Tone, string> = {
  friendly: REVIEW.followUp,
  formal: REVIEW.followUpFormal,
  short: REVIEW.followUpShort,
}
const MAX = 500

export function FollowUpSheet({
  open,
  onOpenChange,
  onSent,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSent: () => void
}) {
  const [tone, setTone] = useState<Tone>("friendly")
  const [text, setText] = useState(DRAFTS.friendly)
  const [rewriting, setRewriting] = useState(false)
  const [version, setVersion] = useState(0)
  const [sending, send] = useSending()
  const areaRef = useRef<HTMLTextAreaElement>(null)

  const changeTone = (next: Tone) => {
    setTone(next)
    setText(DRAFTS[next])
    setVersion((value) => value + 1)
  }

  const rewrite = () => {
    setRewriting(true)
    window.setTimeout(() => {
      // Rotate the sentence order a little so a "new version" visibly differs.
      const sentences = DRAFTS[tone].split(/(?<=[.؛])\s+/)
      const greeting = sentences.shift() ?? ""
      setText([greeting, ...sentences.reverse()].join(" "))
      setVersion((value) => value + 1)
      setRewriting(false)
    }, 650)
  }

  return (
    <Sheet
      footer={
        <div className="flex flex-col items-center gap-2">
          <IosButton
            aria-busy={sending}
            className="w-full"
            disabled={sending || text.trim().length < 20}
            onClick={() =>
              send(() => {
                onOpenChange(false)
                onSent()
              })
            }
            size="lg"
          >
            {sending ? <Spinner className="size-5" /> : null}
            {sending ? "در حال ارسال…" : "ارسال پیام"}
          </IosButton>
          <p className="text-[12px] leading-[18px] font-normal text-label-quaternary">با اسم خودت و از طرف خودت فرستاده میشه</p>
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      subtitle={`به منابع انسانی ${REVIEW.brand.name}`}
      title="پیام پیگیری"
    >
      <div className="flex flex-col gap-4">
        <Eyebrow className="px-1">پیش‌نویس آماده‌ست؛ هر جاش رو خواستی عوض کن</Eyebrow>
        <div className="relative rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.05)] focus-within:shadow-[inset_0_0_0_1.5px_rgb(0_122_255/0.5)]">
          <textarea
            aria-label="متن پیام"
            className={cn(
              "ios-swap min-h-[168px] w-full resize-none bg-transparent text-[15px] leading-[27px] font-normal text-label outline-none",
              "transition-opacity duration-300 ease-ios",
              rewriting && "opacity-30",
            )}
            key={version}
            maxLength={MAX}
            onChange={(event) => setText(event.target.value)}
            ref={areaRef}
            value={text}
          />
          {rewriting ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner className="size-5 text-ios-blue" />
            </span>
          ) : null}
          <div className="mt-2 flex items-center justify-between text-[12px]">
            <button
              className="ios-press rounded-md font-medium text-ios-blue outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={() => areaRef.current?.focus()}
              type="button"
            >
              ویرایش
            </button>
            <span className={cn("font-normal tabular-nums", text.length > MAX - 40 ? "text-[#c93400]" : "text-label-quaternary")}>
              {faDigits(text.length)} / {faDigits(MAX)}
            </span>
          </div>
        </div>

        <SegmentedControl
          label="لحن پیام"
          onValueChange={changeTone}
          options={[
            { value: "friendly", label: "دوستانه" },
            { value: "formal", label: "رسمی" },
            { value: "short", label: "کوتاه‌تر" },
          ]}
          value={tone}
        />

        <div className="flex items-center justify-between gap-3 px-1">
          <p className="flex items-center gap-1.5 text-[12px] leading-[18px] font-normal text-label-tertiary">
            <Lightbulb aria-hidden="true" className="size-3.5" strokeWidth={2} />
            بهترین زمان: صبح روز کاری، ۹ تا ۱۱
          </p>
          <TextLink onClick={rewrite}>نسخه‌ی دیگه</TextLink>
        </div>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------ reschedule */

export function RescheduleSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const setInterview = useApplicationsStore((state) => state.setInterview)
  const [day, setDay] = useState<(typeof RESCHEDULE_DAYS)[number]["id"]>("mon")
  const [picked, setPicked] = useState<string[]>([`mon|${RESCHEDULE_SLOTS[1]}`, `mon|${RESCHEDULE_SLOTS[4]}`])
  const [reason, setReason] = useState("")
  const [sending, send] = useSending()

  const toggle = (slot: string) => {
    const key = `${day}|${slot}`
    setPicked((current) => {
      if (current.includes(key)) return current.filter((item) => item !== key)
      if (current.length >= 3) {
        showToast("حداکثر ۳ زمان می‌تونی پیشنهاد بدی", "default")
        return current
      }
      return [...current, key]
    })
  }

  const label = (key: string) => {
    const [dayId, slot] = key.split("|")
    return `${RESCHEDULE_DAYS.find((item) => item.id === dayId)?.label} • ${slot}`
  }

  return (
    <Sheet
      footer={
        <IosButton
          aria-busy={sending}
          className="w-full"
          disabled={sending || picked.length === 0}
          onClick={() =>
            send(() => {
              const slots = picked.map(label)
              setInterview("rescheduled", slots)
              onOpenChange(false)
              showToast("زمان‌های پیشنهادیت فرستاده شد", "success", {
                description: `${INVITE.brand.name} معمولاً تا فردا جواب می‌ده`,
                action: { label: "برگردون", onClick: () => setInterview("pending") },
              })
            })
          }
          size="lg"
        >
          {sending ? <Spinner className="size-5" /> : null}
          {sending ? "در حال ارسال…" : "ارسال پیشنهاد"}
        </IosButton>
      }
      onOpenChange={onOpenChange}
      open={open}
      subtitle="تا ۳ زمان که برات جوره رو انتخاب کن"
      title="پیشنهاد زمان دیگه"
    >
      <div className="flex flex-col gap-4">
        <SegmentedControl
          label="روز"
          onValueChange={setDay}
          options={RESCHEDULE_DAYS.map((item) => ({ value: item.id, label: item.label }))}
          value={day}
        />
        <div className="ios-swap grid grid-cols-3 gap-2" key={day} role="group" aria-label="ساعت">
          {RESCHEDULE_SLOTS.map((slot) => {
            const selected = picked.includes(`${day}|${slot}`)
            return (
              <button
                aria-pressed={selected}
                className={cn(
                  "ios-press h-12 rounded-[14px] text-[15px] tabular-nums outline-none",
                  "transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  selected
                    ? "bg-tint-blue font-semibold text-ios-blue shadow-[inset_0_0_0_1.5px_rgb(0_122_255/0.5)]"
                    : "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]",
                )}
                key={slot}
                onClick={() => toggle(slot)}
                type="button"
              >
                {slot}
              </button>
            )
          })}
        </div>
        <div className="flex min-h-6 flex-wrap items-center gap-1.5 px-1">
          <span className="text-[12px] font-normal text-label-tertiary">{faDigits(picked.length)} از ۳ انتخاب شد</span>
          {picked.map((key) => (
            <span className="ios-swap rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-label-secondary" key={key}>
              {label(key)}
            </span>
          ))}
        </div>
        <label className="flex flex-col gap-2">
          <span className="px-1 text-[13px] font-medium text-label-secondary">دلیل (اختیاری)</span>
          <textarea
            className="min-h-[88px] resize-none rounded-[16px] bg-white p-3.5 text-[15px] leading-6 text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.05)] outline-none placeholder:text-label-faint focus:shadow-[inset_0_0_0_1.5px_rgb(0_122_255/0.5)]"
            maxLength={200}
            onChange={(event) => setReason(event.target.value)}
            placeholder="مثلاً: شنبه صبح سر کار فعلیم هستم"
            value={reason}
          />
        </label>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------ practice */

const FEEDBACK = [
  { ok: ["از یه نمونه‌ی واقعی شروع کردی", "آرامش صدات حس اعتماد می‌ده"], add: "عدد بگو؛ مثلاً «فروش ماهانه‌م ۳۰٪ بیشتر شد»." },
  { ok: ["مسیر کار رو قدم‌به‌قدم گفتی", "نتیجه رو واضح بیان کردی"], add: "یه جمله درباره‌ی چیزی که یاد گرفتی اضافه کن." },
]

export function PracticeSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState(1)
  const [answered, setAnswered] = useState(true)
  const [recording, setRecording] = useState(false)
  const [showSample, setShowSample] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const total = INVITE.questions.length
  const feedback = FEEDBACK[step % FEEDBACK.length]

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [answered, step, showSample])

  const record = () => {
    setRecording(true)
    window.setTimeout(() => {
      setRecording(false)
      setAnswered(true)
    }, 1400)
  }

  const next = () => {
    if (step === total - 1) {
      onOpenChange(false)
      showToast("تمرین تموم شد", "success", { description: "۵ از ۵ سؤال رو جواب دادی؛ شنبه می‌درخشی" })
      setStep(1)
      setAnswered(true)
      return
    }
    setStep((value) => value + 1)
    setAnswered(false)
    setShowSample(false)
  }

  return (
    <Sheet
      footer={
        <div className="flex flex-col items-center gap-1">
          {answered ? (
            <IosButton className="w-full" onClick={next} size="lg">
              {step === total - 1 ? "تموم کردن تمرین" : "سؤال بعدی"}
            </IosButton>
          ) : (
            <IosButton aria-busy={recording} className="w-full" disabled={recording} onClick={record} size="lg">
              {recording ? "در حال گوش دادن…" : "جواب دادن با صدا"}
            </IosButton>
          )}
          {answered ? (
            <TextLink onClick={() => setAnswered(false)} tone="gray">
              دوباره جواب می‌دم
            </TextLink>
          ) : (
            <span className="h-8" />
          )}
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      subtitle={`سؤال ${faDigits(step + 1)} از ${faDigits(total)}`}
      title="تمرین مصاحبه"
    >
      <div className="flex flex-col gap-4">
        <div aria-hidden="true" className="flex gap-1">
          {Array.from({ length: total }, (_, index) => (
            <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-[#e5e5ea]" key={index}>
              <span
                className="absolute inset-0 origin-right rounded-full bg-ios-blue transition-transform duration-500 ease-ios"
                style={{ transform: `scaleX(${index <= step ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>

        <div className="ios-swap flex items-start gap-2.5" key={`q-${step}`}>
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-tint-blue text-[13px] font-semibold text-ios-blue">
            ج
          </span>
          <div className="max-w-[85%] rounded-[20px] rounded-ss-md bg-white px-4 py-3 text-[15px] leading-[26px] text-label shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
            {INVITE.questions[step]}
          </div>
        </div>

        {recording ? (
          <div className="ios-swap flex items-center gap-2 self-end rounded-[20px] bg-ios-blue/10 px-4 py-3 text-[14px] text-ios-blue">
            <Mic aria-hidden="true" className="ios-pulse size-4" strokeWidth={2} />
            دارم گوش می‌دم…
          </div>
        ) : null}

        {answered ? (
          <>
            <div className="ios-swap flex items-center gap-2 self-end rounded-[20px] rounded-se-md bg-ios-blue px-4 py-3 text-[14px] text-white">
              <Mic aria-hidden="true" className="size-4" strokeWidth={2} />
              جواب صوتی • ۰:۴۲
            </div>
            <div className="ios-swap rounded-[20px] bg-white p-4 [animation-delay:120ms]">
              <Eyebrow>بازخورد دستیار</Eyebrow>
              <ul className="mt-2 flex flex-col gap-2.5">
                {feedback.ok.map((item) => (
                  <Reason key={item} kind="ok">
                    {item}
                  </Reason>
                ))}
                <Reason kind="add">{feedback.add}</Reason>
              </ul>
              <div className="mt-2">
                <TextLink onClick={() => setShowSample((value) => !value)}>
                  {showSample ? "بستن جواب نمونه" : "دیدن یه جواب نمونه"}
                </TextLink>
              </div>
              <div
                className="grid transition-[grid-template-rows,opacity] duration-500 ease-ios"
                style={{ gridTemplateRows: showSample ? "1fr" : "0fr", opacity: showSample ? 1 : 0 }}
              >
                <p className="min-h-0 overflow-hidden text-[14px] leading-6 text-label-secondary">
                  «پارسال یه مشتری برای یه کت اومد ولی مردد بود. به جای اصرار، پرسیدم برای چه مراسمی می‌خواد و دو گزینه‌ی
                  متناسب نشونش دادم. همون روز خرید کرد و ماه بعد با دوستش برگشت.»
                </p>
              </div>
            </div>
          </>
        ) : null}
        <div ref={scrollRef} />
      </div>
    </Sheet>
  )
}
