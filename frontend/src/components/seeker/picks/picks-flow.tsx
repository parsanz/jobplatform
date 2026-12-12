"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, FileText, ListChecks, MessageSquareText } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { IosSwitch } from "@/components/ios/ios-switch"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { SeekerTabBar } from "@/components/layout/seeker-tab-bar"
import { HomePreview } from "@/components/seeker/home/home-preview"
import { APPLICATIONS_BASE, PICKS_BASE } from "@/components/seeker/applications/applications-data"
import {
  ActionBar,
  BarInfo,
  Card,
  DetailFrame,
  Eyebrow,
  Hairline,
  LetterBadge,
  OptionPills,
  SuccessMark,
  Tag,
  TextLink,
} from "@/components/seeker/applications/applications-ui"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { PICKS, START_OPTIONS, messageFor, type Pick } from "./picks-data"
import { usePicksStore } from "./picks-store"

/* ------------------------------------------------------------ review */

function ReviewRow({
  icon,
  title,
  detail,
  tone = "gray",
  action,
}: {
  icon: React.ReactNode
  title: string
  detail: string
  tone?: "gray" | "green" | "orange"
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-grouped text-label [&_svg]:size-[18px]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-[22px] font-medium text-label">{title}</p>
        <p
          className={cn(
            "truncate text-[12px] leading-[18px] transition-colors duration-300",
            tone === "green" && "font-medium text-[#248a3d]",
            tone === "orange" && "font-medium text-[#c93400]",
            tone === "gray" && "text-label-quaternary",
          )}
        >
          {detail}
        </p>
      </div>
      {action}
    </div>
  )
}

function ReviewCard({ pick, onAnswer, onEdit }: { pick: Pick; onAnswer: () => void; onEdit: () => void }) {
  const answered = usePicksStore((state) => state.startAnswer !== null)
  const custom = usePicksStore((state) => state.messages[pick.id])
  const ready = !pick.needsAnswer || answered

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <LetterBadge brand={pick.brand} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] leading-6 font-semibold text-label">{pick.title}</p>
          <p className="text-[12px] text-label-tertiary">
            {pick.brand.name} • {pick.place}
          </p>
        </div>
        <Tag className="ios-swap" key={String(ready)} tone={ready ? "green" : "orange"}>
          {ready ? "آماده" : "یه سؤال مونده"}
        </Tag>
      </div>
      <Hairline className="mt-3" />
      <ReviewRow detail="Sepehr-Saeidi-CV.pdf • ۲۴۰ کیلوبایت" icon={<FileText strokeWidth={1.8} />} title="رزومه" />
      <Hairline />
      <ReviewRow
        action={<TextLink onClick={onEdit}>ویرایش</TextLink>}
        detail={custom ? "ویرایش کردی" : (custom ?? messageFor(pick)).slice(0, 48) + "…"}
        icon={<MessageSquareText strokeWidth={1.8} />}
        title="پیام همراه"
      />
      {pick.questions ? (
        <>
          <Hairline />
          <ReviewRow
            action={
              pick.needsAnswer ? (
                <TextLink onClick={onAnswer}>{answered ? "تغییر" : "جواب بده"}</TextLink>
              ) : undefined
            }
            detail={
              ready
                ? `${faDigits(pick.questions)} از ${faDigits(pick.questions)} جواب داده شد`
                : "۱ سؤال جواب می‌خواد"
            }
            icon={<ListChecks strokeWidth={1.8} />}
            title="سؤال‌های کارفرما"
            tone={ready ? "green" : "orange"}
          />
        </>
      ) : null}
    </Card>
  )
}

function QuestionSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const startAnswer = usePicksStore((state) => state.startAnswer)
  const rememberAnswer = usePicksStore((state) => state.rememberAnswer)
  const answer = usePicksStore((state) => state.answer)
  const [value, setValue] = useState<string>(startAnswer ?? "two-weeks")
  const [remember, setRemember] = useState(rememberAnswer)

  return (
    <Sheet
      footer={
        <IosButton
          className="w-full"
          onClick={() => {
            answer(value, remember)
            onOpenChange(false)
            showToast("جوابت ذخیره شد", "success", {
              description: remember ? "برای آگهی‌های بعدی هم خودکار پر میشه" : undefined,
            })
          }}
          size="lg"
        >
          ذخیره‌ی جواب
        </IosButton>
      }
      onOpenChange={onOpenChange}
      open={open}
      subtitle="مشاور فروش حضوری • ستاره"
      title="سؤال ستاره"
    >
      <div className="flex flex-col gap-4">
        <p className="px-1 text-[17px] leading-[27px] font-semibold text-label">از کی می‌تونی شروع به کار کنی؟</p>
        <OptionPills label="زمان شروع" onChange={setValue} options={START_OPTIONS} value={value as (typeof START_OPTIONS)[number]["value"]} />
        <div className="rounded-[16px] bg-[#eef4ff] p-3.5">
          <Eyebrow>پیشنهاد</Eyebrow>
          <p className="mt-1 text-[13px] leading-[22px] text-label">
            توی پروفایلت نوشتی از ۱ دی آزادی؛ «تا ۲ هفته» با اون جوره.
          </p>
        </div>
        <label className="flex min-h-[56px] items-center justify-between gap-3 rounded-[16px] bg-white px-4">
          <span className="text-[14px] leading-[22px] text-label">برای آگهی‌های بعدی هم یادت بمونه</span>
          <IosSwitch checked={remember} onCheckedChange={setRemember} />
        </label>
      </div>
    </Sheet>
  )
}

function MessageSheet({ pick, onOpenChange }: { pick: Pick | null; onOpenChange: (open: boolean) => void }) {
  const messages = usePicksStore((state) => state.messages)
  const setMessage = usePicksStore((state) => state.setMessage)
  const [text, setText] = useState("")

  useEffect(() => {
    if (pick) setText(messages[pick.id] ?? messageFor(pick))
  }, [pick, messages])

  return (
    <Sheet
      footer={
        <IosButton
          className="w-full"
          disabled={text.trim().length < 20}
          onClick={() => {
            if (pick) setMessage(pick.id, text)
            onOpenChange(false)
          }}
          size="lg"
        >
          ذخیره‌ی پیام
        </IosButton>
      }
      onOpenChange={onOpenChange}
      open={pick !== null}
      subtitle={pick ? `${pick.title} • ${pick.brand.name}` : undefined}
      title="پیام همراه"
    >
      <div className="rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.05)] focus-within:shadow-[inset_0_0_0_1.5px_rgb(0_122_255/0.5)]">
        <textarea
          aria-label="متن پیام همراه"
          className="min-h-[180px] w-full resize-none bg-transparent text-[15px] leading-[27px] text-label outline-none"
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
          value={text}
        />
        <p className="text-start text-[12px] text-label-quaternary tabular-nums">{faDigits(text.length)} / ۵۰۰</p>
      </div>
    </Sheet>
  )
}

export function PicksReview() {
  const router = useRouter()
  const selected = usePicksStore((state) => state.selected)
  const selectAll = usePicksStore((state) => state.selectAll)
  const answered = usePicksStore((state) => state.startAnswer !== null)
  const markSent = usePicksStore((state) => state.markSent)
  const [questionOpen, setQuestionOpen] = useState(false)
  const [editing, setEditing] = useState<Pick | null>(null)
  const [sending, setSending] = useState(false)

  // A cold link starts with the two picks from the design.
  useEffect(() => {
    if (usePicksStore.getState().selected.length === 0) selectAll(["ava", "setare"])
  }, [selectAll])

  const picks = PICKS.filter((pick) => selected.includes(pick.id))
  const blocking = picks.find((pick) => pick.needsAnswer && !answered)
  const count = faDigits(picks.length)

  const send = () => {
    setSending(true)
    window.setTimeout(() => {
      markSent(picks.map((pick) => pick.id))
      router.push(`${PICKS_BASE}?view=sent&n=${picks.length}`)
    }, 900)
  }

  return (
    <DetailFrame
      bar={
        <ActionBar shown={picks.length > 0}>
          {blocking ? (
            <div className="ios-swap flex flex-col gap-2" key="blocked">
              <BarInfo>
                <span className="font-medium text-[#c93400]">اول سؤال {blocking.brand.name} رو جواب بده</span>
              </BarInfo>
              <IosButton className="w-full" onClick={() => setQuestionOpen(true)} size="lg">
                جواب دادن به سؤال
              </IosButton>
            </div>
          ) : (
            <div className="ios-swap flex flex-col gap-2" key="ready">
              <BarInfo>
                <span className="font-medium text-[#248a3d]">همه چیز آماده‌ست</span>
                <span className="text-label-quaternary">با اسم خودت فرستاده میشه</span>
              </BarInfo>
              <IosButton aria-busy={sending} className="w-full" disabled={sending} onClick={send} size="lg">
                {sending ? <Spinner className="size-5" /> : null}
                {sending ? "در حال ارسال…" : `ارسال ${count} درخواست`}
              </IosButton>
            </div>
          )}
        </ActionBar>
      }
      fallback={PICKS_BASE}
      sentinelTop={110}
      subtitle={`${count} درخواست`}
      title="یه نگاه قبل از ارسال"
    >
      <header className="ios-stagger mt-4">
        <h1 className="text-[28px] leading-[40px] font-bold text-label">یه نگاه قبل از ارسال</h1>
        <p className="mt-1 text-[14px] leading-6 text-label-tertiary">
          برای هر آگهی، رزومه و پیامت رو آماده کردیم. هر کدوم رو خواستی عوض کن.
        </p>
      </header>
      <div className="ios-stagger mt-5 flex flex-col gap-4">
        {picks.map((pick) => (
          <ReviewCard key={pick.id} onAnswer={() => setQuestionOpen(true)} onEdit={() => setEditing(pick)} pick={pick} />
        ))}
      </div>
      <QuestionSheet onOpenChange={setQuestionOpen} open={questionOpen} />
      <MessageSheet onOpenChange={(open) => !open && setEditing(null)} pick={editing} />
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ sent */

export function PicksSent({ count }: { count: number }) {
  const sent = usePicksStore((state) => state.sent)
  const picks = PICKS.filter((pick) => sent.includes(pick.id))
  const shown = picks.length ? picks : PICKS.slice(0, count || 2)

  return (
    <div className="relative isolate flex min-h-full flex-1 flex-col bg-grouped px-5 pt-[max(56px,env(safe-area-inset-top))] pb-10">
      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col">
        <div className="ios-stagger flex flex-col items-center pt-10 text-center">
          <SuccessMark size={80} />
          <h1 className="mt-6 text-[26px] leading-[38px] font-bold text-label">{faDigits(shown.length)} درخواست فرستاده شد</h1>
          <p className="mt-1 max-w-[300px] text-[14px] leading-6 text-label-tertiary">
            از این به بعد وضعیتشون رو توی «درخواست‌ها» دنبال کن؛ هر تغییری بود خبرت می‌کنیم.
          </p>
        </div>
        <Card className="ios-stagger mt-8 overflow-hidden">
          {shown.map((pick, index) => (
            <div className="relative flex items-center gap-3 px-4 py-3.5" key={pick.id} style={{ animationDelay: `${300 + index * 80}ms` }}>
              {index > 0 ? <Hairline className="absolute inset-x-4 top-0" /> : null}
              <LetterBadge brand={pick.brand} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-6 font-medium text-label">{pick.title}</p>
                <p className="text-[12px] text-label-tertiary">{pick.brand.name}</p>
              </div>
              <span className="text-[12px] font-medium text-[#248a3d]">ارسال شد • الان</span>
            </div>
          ))}
        </Card>
        <div className="mt-auto flex flex-col items-center gap-2 pt-10">
          <IosButton asChild className="w-full" size="lg">
            <Link href={APPLICATIONS_BASE}>دیدن درخواست‌ها</Link>
          </IosButton>
          <TextLink href={PICKS_BASE} tone="gray">
            برگشت به پیشنهادها
          </TextLink>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ settings */

function SettingRow({ title, value, onClick }: { title: string; value: string; onClick: () => void }) {
  return (
    <button
      className="ios-press flex min-h-[52px] w-full items-center justify-between gap-3 px-4 text-start outline-none focus-visible:bg-[#f7f7fa] active:bg-[#f7f7fa]"
      onClick={onClick}
      type="button"
    >
      <span className="text-[15px] text-label">{title}</span>
      <span className="flex items-center gap-1 text-[14px] text-label-quaternary">
        {value}
        <ChevronLeft aria-hidden="true" className="size-[18px] text-label-faint" strokeWidth={2} />
      </span>
    </button>
  )
}

function Group({ title, footer, children }: { title: string; footer?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="px-4 text-[13px] font-normal text-label-tertiary">{title}</h2>
      <Card className="overflow-hidden">{children}</Card>
      {footer ? <p className="px-4 text-[12px] leading-[18px] text-label-quaternary">{footer}</p> : null}
    </section>
  )
}

export function PicksSettings() {
  const minMatch = usePicksStore((state) => state.minMatch)
  const urgent = usePicksStore((state) => state.urgent)
  const digest = usePicksStore((state) => state.digest)
  const dismissed = usePicksStore((state) => state.dismissed)
  const setMinMatch = usePicksStore((state) => state.setMinMatch)
  const setUrgent = usePicksStore((state) => state.setUrgent)
  const setDigest = usePicksStore((state) => state.setDigest)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return
    const id = window.setTimeout(() => setSaved(false), 1600)
    return () => window.clearTimeout(id)
  }, [saved])

  const soon = (label: string) => showToast(label, "default", { description: "توی نسخه‌ی واقعی همین‌جا عوضش می‌کنی" })
  const changed = <T,>(fn: (value: T) => void) => (value: T) => {
    fn(value)
    setSaved(true)
  }

  return (
    <DetailFrame fallback={PICKS_BASE} sentinelTop={90} subtitle="پیشنهاد هوشمند" title="تنظیمات پیشنهادها">
      <header className="ios-stagger mt-4 flex items-end justify-between gap-3">
        <h1 className="text-[28px] leading-[40px] font-bold text-label">تنظیمات پیشنهادها</h1>
        <span aria-live="polite" className="mb-2">
          <span
            className={cn(
              "block text-[12px] font-medium text-[#248a3d] transition-opacity duration-300",
              saved ? "opacity-100" : "opacity-0",
            )}
          >
            ذخیره شد
          </span>
        </span>
      </header>
      <div className="ios-stagger mt-5 flex flex-col gap-6">
        <Group title="بر اساس">
          <SettingRow onClick={() => soon("انتخاب رزومه")} title="رزومه" value="Sepehr-Saeidi-CV" />
          <Hairline className="ms-4" />
          <SettingRow onClick={() => soon("عنوان‌های شغلی")} title="عنوان‌های شغلی" value="فروش حضوری، ۲ مورد دیگه" />
          <Hairline className="ms-4" />
          <SettingRow onClick={() => soon("شهر")} title="شهر" value="تهران، کرج" />
          <Hairline className="ms-4" />
          <SettingRow onClick={() => soon("حداقل حقوق")} title="حداقل حقوق" value="۲۰ میلیون" />
          <Hairline className="ms-4" />
          <SettingRow onClick={() => soon("نوع همکاری")} title="نوع همکاری" value="تمام‌وقت، دورکاری" />
        </Group>

        <Group footer="هرچی بالاتر، پیشنهادها کمتر ولی دقیق‌تر." title="حداقل تطابق">
          <div className="p-3">
            <SegmentedControl
              label="حداقل تطابق"
              onValueChange={changed(setMinMatch)}
              options={[
                { value: "60", label: "۶۰٪" },
                { value: "70", label: "۷۰٪" },
                { value: "80", label: "۸۰٪" },
              ]}
              value={minMatch}
            />
          </div>
        </Group>

        <Group title="خبرم کن">
          <label className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2">
            <span>
              <span className="block text-[15px] text-label">آگهی خیلی جور، فوری</span>
              <span className="block text-[12px] text-label-quaternary">وقتی تطابق بالای ۸۵٪ باشه</span>
            </span>
            <IosSwitch checked={urgent} onCheckedChange={changed(setUrgent)} />
          </label>
          <Hairline className="ms-4" />
          <label className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2">
            <span>
              <span className="block text-[15px] text-label">خلاصه‌ی روزانه</span>
              <span className="block text-[12px] text-label-quaternary">هر روز ساعت ۹</span>
            </span>
            <IosSwitch checked={digest} onCheckedChange={changed(setDigest)} />
          </label>
        </Group>

        <Group footer="تغییرات خودکار ذخیره میشن و از پیشنهادهای فردا اعمال میشن." title="بقیه">
          <SettingRow onClick={() => soon("آگهی‌هایی که رد کردی")} title="آگهی‌هایی که رد کردی" value={`${faDigits(7 + dismissed.length)} آگهی`} />
        </Group>
      </div>
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ notification */

/** The morning push banner over the home screen; tap it to open today's picks. */
export function PicksNotification() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setShown(true), 700)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className="relative">
      <HomePreview />
      <SeekerTabBar />
      <Link
        aria-label="۴ آگهی تازه با رزومه‌ت جوره؛ باز کردن پیشنهاد هوشمند"
        className={cn(
          "fixed inset-x-3 top-[max(10px,env(safe-area-inset-top))] z-50 mx-auto flex max-w-[420px] items-center gap-3 rounded-[24px] p-3.5 outline-none",
          "bg-white/80 shadow-[0_10px_30px_rgb(0_0_0/0.12)] backdrop-blur-2xl backdrop-saturate-150",
          "transition-[translate,opacity,scale] duration-500 ease-ios active:scale-[0.98]",
          shown ? "translate-y-0 opacity-100" : "-translate-y-[130%] opacity-0",
        )}
        href={PICKS_BASE}
      >
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-ios-blue text-[15px] font-bold text-white">
          ج
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between text-[12px] text-label-tertiary">
            <span>جابینو</span>
            <span>الان</span>
          </span>
          <span className="block text-[14px] leading-[22px] font-semibold text-label">۴ آگهی تازه با رزومه‌ت جوره</span>
          <span className="block truncate text-[13px] leading-5 text-label-secondary">
            کارشناس فروش سازمانی • ۸۷٪ تطابق و ۳ تای دیگه
          </span>
        </span>
      </Link>
    </div>
  )
}
