"use client"

import { useState } from "react"
import { CircleHelp, Copy, Link2, Lightbulb, Lock, Mail, MessageCircle, MoreHorizontal } from "lucide-react"

import { FormDivider, FormGroup, RoundCheck, ToggleRow } from "@/components/ios/form"
import { IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { COMPANY, COMPANY_JOBS, type CompanyInterview, type InterviewOutcome } from "./company-data"
import { type FollowChannel, type FollowPrefs, useCompanyPreviewStore } from "./company-store"
import { CompanyMark, Dot, HelpfulButton, faRating } from "./company-ui"

type SheetBaseProps = { open: boolean; onOpenChange: (open: boolean) => void }

const SHARE_URL = `jobino.ir/c/${COMPANY.slug}`

export function copyCompanyLink() {
  void navigator.clipboard?.writeText(`https://${SHARE_URL}`).catch(() => undefined)
  showToast("لینک کپی شد", "success")
}

/* ------------------------------------------------------------------ Follow */

export function FollowSheet({ open, onOpenChange }: SheetBaseProps) {
  const following = useCompanyPreviewStore((state) => state.following)
  const saved = useCompanyPreviewStore((state) => state.prefs)
  const follow = useCompanyPreviewStore((state) => state.follow)
  const unfollow = useCompanyPreviewStore((state) => state.unfollow)
  const [prefs, setPrefs] = useState<FollowPrefs>(saved)
  const [syncedOpen, setSyncedOpen] = useState(open)

  // Start from the saved preferences every time the sheet opens.
  if (open !== syncedOpen) {
    setSyncedOpen(open)
    if (open) setPrefs(saved)
  }

  const nothingSelected = !prefs.allJobs && !prefs.matchingOnly && !prefs.events

  const submit = () => {
    follow(prefs)
    onOpenChange(false)
    if (following) {
      showToast("تنظیمات اعلان ذخیره شد", "success")
      return
    }
    showToast(`${COMPANY.name} رو دنبال می‌کنی`, "success", {
      description: prefs.matchingOnly ? "فقط آگهی‌های مناسب تو رو خبر می‌دیم" : "آگهی‌های تازه رو خبر می‌دیم",
      action: { label: "تنظیمات", onClick: () => onOpenChange(true) },
    })
  }

  return (
    <Sheet
      footer={
        <div className="flex flex-col items-center gap-3">
          <IosButton className="w-full" disabled={nothingSelected} onClick={submit} size="lg">
            {following ? "ذخیره‌ی تغییرات" : "دنبال کردن"}
          </IosButton>
          {following ? (
            <IosButton
              className="w-full"
              onClick={() => {
                unfollow()
                onOpenChange(false)
                showToast(`دیگه ${COMPANY.name} رو دنبال نمی‌کنی`, "default", {
                  action: { label: "واگرد", onClick: () => follow(prefs) },
                })
              }}
              size="md"
              variant="destructive"
            >
              لغو دنبال کردن
            </IosButton>
          ) : (
            <p className="text-[12px] font-normal text-label-quaternary">هر وقت بخوای، از همین صفحه لغوش کن</p>
          )}
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      title={following ? "تنظیمات دنبال کردن" : "دنبال کردن"}
      tone="grouped"
    >
      <div className="flex flex-col gap-6 px-1">
        <div className="flex items-center gap-3 px-1">
          <CompanyMark name={COMPANY.name} radius={13} size={48} tone="white" />
          <div className="min-w-0">
            <p className="text-[17px] leading-6 font-semibold text-label">{COMPANY.name}</p>
            <p className="mt-0.5 text-[13px] font-normal text-label-tertiary">هر وقت آگهی تازه‌ای منتشر کنه، خبرت می‌کنیم</p>
          </div>
        </div>

        <FormGroup footer={nothingSelected ? "حداقل یکی رو روشن کن تا خبرت کنیم." : undefined} title="درباره‌ی چی خبرت کنیم؟">
          <ToggleRow
            checked={prefs.allJobs}
            onCheckedChange={(checked) =>
              setPrefs((p) => ({ ...p, allJobs: checked, matchingOnly: checked ? false : p.matchingOnly }))
            }
            title="همه‌ی آگهی‌های جدید"
          />
          <FormDivider />
          <ToggleRow
            checked={prefs.matchingOnly}
            onCheckedChange={(checked) =>
              setPrefs((p) => ({ ...p, matchingOnly: checked, allJobs: checked ? false : p.allJobs }))
            }
            subtitle="بر اساس پروفایل و ترجیحات"
            title="فقط آگهی‌های مناسب من"
          />
          <FormDivider />
          <ToggleRow
            checked={prefs.events}
            onCheckedChange={(checked) => setPrefs((p) => ({ ...p, events: checked }))}
            title="رویدادها و روزهای استخدامی"
          />
        </FormGroup>

        <div className="flex flex-col gap-[7px]">
          <p className="px-1 text-[13px] font-normal text-label-tertiary">از چه راهی؟</p>
          <SegmentedControl<FollowChannel>
            label="راه اطلاع‌رسانی"
            onValueChange={(channel) => setPrefs((p) => ({ ...p, channel }))}
            options={[
              { value: "app", label: "اعلان برنامه" },
              { value: "email", label: "ایمیل" },
              { value: "both", label: "هر دو" },
            ]}
            value={prefs.channel}
          />
        </div>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------- Share */

const SHARE_TARGETS = [
  { key: "message", label: "پیام", icon: MessageCircle, className: "bg-ios-green text-white" },
  { key: "email", label: "ایمیل", icon: Mail, className: "bg-ios-blue text-white" },
  { key: "copy", label: "کپی متن", icon: Copy, className: "bg-[#8e8e93] text-white" },
  { key: "more", label: "بیشتر", icon: MoreHorizontal, className: "bg-[#d1d1d6] text-white" },
] as const

export function ShareSheet({ open, onOpenChange }: SheetBaseProps) {
  const shareText = `${COMPANY.name} در جابینو — ${faDigits(COMPANY_JOBS.length)} فرصت شغلی فعال\nhttps://${SHARE_URL}`

  const handleTarget = (key: (typeof SHARE_TARGETS)[number]["key"]) => {
    if (key === "copy") {
      void navigator.clipboard?.writeText(shareText).catch(() => undefined)
      showToast("متن کپی شد", "success")
      onOpenChange(false)
      return
    }
    if (key === "email") {
      window.location.href = `mailto:?subject=${encodeURIComponent(COMPANY.name)}&body=${encodeURIComponent(shareText)}`
      return
    }
    if (key === "message") {
      window.location.href = `sms:?&body=${encodeURIComponent(shareText)}`
      return
    }
    if (typeof navigator.share === "function") {
      void navigator.share({ title: COMPANY.name, text: shareText, url: `https://${SHARE_URL}` }).catch(() => undefined)
    } else {
      copyCompanyLink()
    }
  }

  return (
    <Sheet onOpenChange={onOpenChange} open={open} title="اشتراک‌گذاری">
      <div className="flex flex-col gap-4 px-1">
        <div className="flex items-center gap-3 rounded-[20px] bg-grouped p-3.5">
          <CompanyMark name={COMPANY.name} radius={14} size={54} tone="white" />
          <div className="min-w-0">
            <p className="text-[17px] leading-6 font-semibold text-label">{COMPANY.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-normal text-label-tertiary">
              {COMPANY.industry}
              <Dot />
              {COMPANY.city}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[12px] font-normal text-label-secondary">
              <span>★ {faRating(COMPANY.rating)}</span>
              <Dot />
              <span>{faDigits(COMPANY_JOBS.length)} آگهی فعال</span>
            </p>
          </div>
        </div>

        <div className="flex h-[52px] items-center gap-2 rounded-[18px] bg-grouped ps-4 pe-1.5">
          <Link2 aria-hidden="true" className="size-4 shrink-0 text-label-quaternary" strokeWidth={2} />
          <span className="min-w-0 flex-1 truncate text-start font-sans text-[14px] text-label-secondary" dir="ltr">
            {SHARE_URL}
          </span>
          <button
            className="ios-press inline-flex h-10 shrink-0 items-center gap-1 rounded-[14px] bg-white px-3.5 text-[13px] font-medium text-ios-blue shadow-[0_1px_2px_rgb(0_0_0/0.06)] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={() => {
              copyCompanyLink()
              onOpenChange(false)
            }}
            type="button"
          >
            <Copy aria-hidden="true" className="size-3.5" strokeWidth={2} />
            کپی
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1">
          {SHARE_TARGETS.map(({ key, label, icon: Icon, className }) => (
            <button
              className="ios-press flex flex-col items-center gap-2 rounded-2xl py-1 outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              key={key}
              onClick={() => handleTarget(key)}
              type="button"
            >
              <span className={cn("inline-flex size-[60px] items-center justify-center rounded-[16px]", className)}>
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.9} />
              </span>
              <span className="text-[12px] font-normal text-label-secondary">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ Report */

const REPORT_REASONS = [
  "اطلاعات شرکت اشتباهه",
  "آگهی جعلی یا مشکوک",
  "درخواست پول از کارجو",
  "رفتار نامناسب در مصاحبه",
  "مورد دیگه",
] as const

export function ReportSheet({
  open,
  onOpenChange,
  reasons = REPORT_REASONS,
  note = "گزارشت ناشناس می‌مونه و شرکت نمی‌فهمه کی فرستاده",
}: SheetBaseProps & { reasons?: readonly string[]; note?: string }) {
  const [reason, setReason] = useState<string | null>(null)
  const [details, setDetails] = useState("")
  const [sending, setSending] = useState(false)

  const submit = () => {
    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      onOpenChange(false)
      setReason(null)
      setDetails("")
      showToast("گزارشت رسید", "success", { description: "ظرف ۴۸ ساعت بررسیش می‌کنیم. ممنون که کمک کردی." })
    }, 900)
  }

  return (
    <Sheet
      description="به ما بگو چی درست نیست تا بررسی کنیم"
      footer={
        <IosButton aria-busy={sending} className="w-full" disabled={!reason || sending} onClick={submit} size="lg">
          {sending ? <Spinner className="size-5 text-white" /> : "ارسال گزارش"}
        </IosButton>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="گزارش مشکل"
      tone="grouped"
    >
      <div className="flex flex-col gap-3 px-1">
        <div
          className="overflow-hidden rounded-2xl bg-white px-4 py-0.5 shadow-ios-card"
          role="radiogroup"
          aria-label="دلیل گزارش"
        >
          {reasons.map((item, index) => (
            <div key={item}>
              {index > 0 ? <FormDivider /> : null}
              <button
                aria-checked={reason === item}
                className="relative flex w-full items-center justify-between gap-3 py-[13px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]"
                onClick={() => setReason(item)}
                role="radio"
                type="button"
              >
                <span className="text-[15px] font-normal text-label">{item}</span>
                <RoundCheck checked={reason === item} />
              </button>
            </div>
          ))}
        </div>

        <label className="flex flex-col gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-ios-card">
          <span className="text-[12px] font-normal text-label-quaternary">توضیح بیشتر (اختیاری)</span>
          <textarea
            className="block min-h-[66px] w-full resize-none bg-transparent text-[15px] leading-6 font-normal text-label caret-ios-blue outline-none [field-sizing:content] placeholder:text-[#c7c7cc]"
            maxLength={500}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="هر چیزی که به بررسی کمک می‌کنه"
            value={details}
          />
        </label>

        <p className="flex items-center justify-center gap-1.5 text-[12px] font-normal text-label-quaternary">
          <Lock aria-hidden="true" className="size-3.5" strokeWidth={2} />
          {note}
        </p>
      </div>
    </Sheet>
  )
}

/* --------------------------------------------------------------- Interview */

export function OutcomeBadge({ outcome }: { outcome: InterviewOutcome }) {
  const map = {
    offer: { label: "پیشنهاد گرفت", className: "bg-tint-green text-[#248a3d]" },
    rejected: { label: "رد شد", className: "bg-grouped text-label-tertiary" },
    "no-answer": { label: "بی‌جواب", className: "bg-grouped text-label-tertiary" },
  } as const
  const item = map[outcome]
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center rounded-[7px] px-2 text-[11px] font-medium", item.className)}>
      {item.label}
    </span>
  )
}

export function InterviewSheet({ interview, open, onOpenChange }: SheetBaseProps & { interview: CompanyInterview | null }) {
  return (
    <Sheet
      footer={
        interview ? (
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-[12px] font-normal text-label-quaternary">
              {faDigits(interview.helpful)} نفر این تجربه رو مفید دونستن
            </span>
            <HelpfulButton count={interview.helpful} id={`iv-${interview.id}`} />
          </div>
        ) : null
      }
      onOpenChange={onOpenChange}
      open={open && interview !== null}
      title={interview?.role ?? ""}
    >
      {interview ? (
        <div className="flex flex-col gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2 px-1 text-[12px] font-normal text-label-tertiary">
            <OutcomeBadge outcome={interview.outcome} />
            <span>{interview.date}</span>
            <Dot />
            <span>حدود {interview.duration}</span>
            <Dot />
            <span>سختی {faDigits(interview.difficulty)} از ۵</span>
          </div>

          <section className="rounded-[20px] bg-grouped p-4">
            <h3 className="text-[13px] font-normal text-label-tertiary">مراحل</h3>
            <ol className="mt-3 flex flex-col gap-3.5">
              {interview.steps.map((step, index) => (
                <li className="flex items-start gap-3" key={step.title}>
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-medium text-ios-blue">
                    {faDigits(index + 1)}
                  </span>
                  <div>
                    <p className="text-[15px] leading-6 font-medium text-label">{step.title}</p>
                    <p className="text-[12px] font-normal text-label-quaternary">{step.meta}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-[20px] bg-grouped p-4">
            <h3 className="text-[13px] font-normal text-label-tertiary">سؤال‌هایی که پرسیدن</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {interview.questions.map((question) => (
                <li className="flex items-start gap-2.5 text-[15px] leading-6 font-normal text-label" key={question}>
                  <CircleHelp aria-hidden="true" className="mt-[3px] size-[18px] shrink-0 text-ios-blue" strokeWidth={2} />
                  {question}
                </li>
              ))}
            </ul>
          </section>

          {interview.tip ? (
            <p className="flex items-start gap-2.5 rounded-[18px] bg-tint-yellow p-4 text-[14px] leading-6 font-normal text-[#8a5300]">
              <Lightbulb aria-hidden="true" className="mt-[3px] size-[18px] shrink-0" strokeWidth={2} />
              {interview.tip}
            </p>
          ) : null}
        </div>
      ) : null}
    </Sheet>
  )
}
