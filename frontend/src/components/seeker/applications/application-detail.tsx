"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Briefcase,
  CalendarDays,
  Check,
  Clock,
  Eye,
  Flag,
  ListChecks,
  ListOrdered,
  MapPin,
  Share,
  UserRound,
  Users,
  X,
} from "lucide-react"

import { IosAlert } from "@/components/ios/ios-alert"
import { IosButton } from "@/components/ios/ios-button"
import { Sheet } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"
import { nowTime } from "@/components/job/job-store"

import {
  ACTIVE_APPLICATIONS,
  APPLICATIONS_BASE,
  ARCHIVED_APPLICATIONS,
  INVITE,
  OFFER,
  OUTCOME_LABEL,
  REJECTED,
  REVIEW,
  SIMILAR,
  STAGE_LABELS,
  type ActiveApplication,
  type ArchivedApplication,
} from "./applications-data"
import { useApplicationsStore } from "./applications-store"
import {
  ActionBar,
  BarInfo,
  Card,
  DetailFrame,
  DetailHero,
  Eyebrow,
  Hairline,
  LetterBadge,
  NavRow,
  Reason,
  SectionTitle,
  SuccessMark,
  Tag,
  TextLink,
  WARN,
} from "./applications-ui"
import { FollowUpSheet, PracticeSheet, RescheduleSheet } from "./application-sheets"

/* ------------------------------------------------------------------ bits */

type Step = { title: string; detail?: string; state: "done" | "current" | "todo" }

function Timeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="ios-stagger mt-4 flex flex-col">
      {steps.map((step, index) => {
        const last = index === steps.length - 1
        const nextDone = steps[index + 1]?.state !== "todo"
        return (
          <li className="flex gap-3" key={step.title}>
            <div className="flex w-6 shrink-0 flex-col items-center">
              <span
                className={cn(
                  "relative z-10 inline-flex shrink-0 items-center justify-center rounded-full",
                  step.state === "done" && "size-6 bg-ios-green text-white",
                  step.state === "current" && "size-6 bg-tint-blue",
                  step.state === "todo" && "mt-1.5 size-3 bg-[#d1d1d6]",
                )}
              >
                {step.state === "done" ? <Check aria-hidden="true" className="size-3.5" strokeWidth={3} /> : null}
                {step.state === "current" ? (
                  <span className="relative inline-flex size-2.5 rounded-full bg-ios-blue">
                    <span className="absolute inset-0 animate-ping rounded-full bg-ios-blue/40 motion-reduce:hidden" />
                  </span>
                ) : null}
              </span>
              {!last ? (
                <span
                  aria-hidden="true"
                  className={cn("my-1 w-0.5 flex-1 rounded-full", step.state === "done" && nextDone ? "bg-ios-green" : "bg-[#e5e5ea]")}
                />
              ) : null}
            </div>
            <div className={cn("min-w-0 flex-1", !last && "pb-5")}>
              <p
                className={cn(
                  "text-[15px] leading-6",
                  step.state === "todo" ? "font-normal text-label-quaternary" : "font-semibold text-label",
                )}
              >
                {step.title}
                <span className="sr-only">{step.state === "done" ? " (انجام شد)" : step.state === "current" ? " (الان)" : ""}</span>
              </p>
              {step.detail ? (
                <p
                  className={cn(
                    "mt-0.5 text-[12px] leading-[19px] font-normal",
                    step.state === "current" ? "text-ios-blue" : "text-label-quaternary",
                  )}
                >
                  {step.detail}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function stepsFor(app: ActiveApplication): Step[] {
  if (app.id === REVIEW.id) return REVIEW.timeline
  const details = ["امروز ۱۰:۴۲", app.hint ?? "", app.hint ?? "", "اگه انتخاب بشی، همین‌جا خبرت می‌کنیم", undefined]
  const titles = ["ارسال شد", "کارفرما رزومه‌ت رو دید", "در حال بررسی", "دعوت به مصاحبه", "نتیجه"]
  return titles.map((title, index) => ({
    title,
    detail: index + 1 === app.stage || index + 1 > app.stage ? details[index] || undefined : undefined,
    state: index + 1 < app.stage ? "done" : index + 1 === app.stage ? (app.stage === 1 ? "done" : "current") : "todo",
  }))
}

function InsightTile({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <Card className="flex flex-col p-4">
      <span className="inline-flex size-9 items-center justify-center rounded-full bg-tint-blue text-ios-blue [&_svg]:size-[18px]">
        {icon}
      </span>
      <p className="mt-3 text-[16px] leading-6 font-semibold text-label">{title}</p>
      <p className="mt-0.5 text-[12px] leading-[18px] font-normal text-label-tertiary">{detail}</p>
    </Card>
  )
}

function MoreSheet({ open, onOpenChange, onWithdraw }: { open: boolean; onOpenChange: (open: boolean) => void; onWithdraw?: () => void }) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open} title="گزینه‌ها">
      <Card className="overflow-hidden">
        <NavRow
          icon={<Share strokeWidth={1.8} />}
          onClick={() => {
            onOpenChange(false)
            void navigator.clipboard?.writeText("https://jobino.ir/j/48213")
            showToast("لینک آگهی کپی شد", "success")
          }}
          title="اشتراک‌گذاری آگهی"
        />
        <Hairline className="mx-4" />
        <NavRow
          icon={<Flag strokeWidth={1.8} />}
          onClick={() => {
            onOpenChange(false)
            showToast("گزارشت ثبت شد", "success", { description: "ناشناس می‌مونه و بررسیش می‌کنیم" })
          }}
          title="گزارش مشکل این آگهی"
        />
      </Card>
      {onWithdraw ? (
        <button
          className="ios-press mt-3 h-[52px] w-full rounded-[18px] bg-white text-[15px] font-medium text-[#d70015] outline-none focus-visible:ring-2 focus-visible:ring-ios-red/40"
          onClick={() => {
            onOpenChange(false)
            window.setTimeout(onWithdraw, 260)
          }}
          type="button"
        >
          پس گرفتن درخواست
        </button>
      ) : null}
    </Sheet>
  )
}

/** Withdraw → back to the list, then the row folds away while the toast offers undo. */
function useWithdraw(app: { id: string; brand: { name: string } }) {
  const router = useRouter()
  const withdraw = useApplicationsStore((state) => state.withdraw)
  const restore = useApplicationsStore((state) => state.restore)
  return () => {
    router.push(APPLICATIONS_BASE)
    window.setTimeout(() => {
      withdraw(app.id)
      showToast("درخواست پس گرفته شد", "default", {
        description: `${app.brand.name} دیگه رزومه‌ت رو نمی‌بینه`,
        action: { label: "برگردون", onClick: () => restore(app.id) },
      })
    }, 480)
  }
}

/* ------------------------------------------------------------ in review */

export function ReviewDetail({ app }: { app: ActiveApplication }) {
  const followUpAt = useApplicationsStore((state) => state.followUpAt)
  const sendFollowUp = useApplicationsStore((state) => state.sendFollowUp)
  const addedSkills = useApplicationsStore((state) => state.addedSkills)
  const addSkill = useApplicationsStore((state) => state.addSkill)
  const removeSkill = useApplicationsStore((state) => state.removeSkill)
  const [followOpen, setFollowOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const confirmWithdraw = useWithdraw(app)
  const rich = app.id === REVIEW.id
  const crmAdded = addedSkills.includes("CRM")
  const sent = rich && followUpAt

  return (
    <DetailFrame
      bar={
        <ActionBar>
          <BarInfo>
            <span className="text-label-quaternary">ارسال‌شده • {rich ? REVIEW.sentOn : app.time}</span>
            <button
              className="ios-press rounded-md text-[#d70015] outline-none focus-visible:ring-2 focus-visible:ring-ios-red/40"
              onClick={() => setWithdrawOpen(true)}
              type="button"
            >
              پس گرفتن درخواست
            </button>
          </BarInfo>
          {sent ? (
            <div className="ios-swap flex flex-col gap-2">
              <IosButton className="w-full" disabled size="lg" variant="gray">
                پیگیری بعدی از ۲۴ آذر
              </IosButton>
              <p className="text-center text-[12px] font-medium text-[#248a3d]">پیام فرستادی • امروز {followUpAt}</p>
            </div>
          ) : (
            <IosButton className="w-full" onClick={() => setFollowOpen(true)} size="lg">
              پیام پیگیری
            </IosButton>
          )}
        </ActionBar>
      }
      fallback={APPLICATIONS_BASE}
      onMore={() => setMoreOpen(true)}
      subtitle={app.brand.name}
      title={app.title}
    >
      <DetailHero
        brand={app.brand}
        meta={rich ? REVIEW.meta : [app.place, "تمام‌وقت"]}
        tags={
          <>
            {rich ? <Tag tone="green">{faDigits(REVIEW.match)}٪ تطابق</Tag> : null}
            <Tag tone={app.stage === 1 ? "gray" : "blue"}>{app.status}</Tag>
          </>
        }
        title={app.title}
      />

      <div className="ios-stagger mt-6 flex flex-col gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] leading-[26px] font-semibold text-label">وضعیت درخواست</h2>
            <span className="text-[11px] font-normal text-label-quaternary">آخرین تغییر: {rich ? REVIEW.lastChange : app.time}</span>
          </div>
          <Timeline steps={stepsFor(app)} />
        </Card>

        {rich ? (
          <>
            <div className="rounded-[22px] bg-[#eef4ff] p-4">
              <p className="text-[14px] leading-6 font-normal text-label">
                اضافه کردن «کار با CRM» به پروفایلت، شانست رو برای همین آگهی بیشتر می‌کنه.
              </p>
              <TextLink
                className={cn("mt-1", crmAdded && "text-[#248a3d]")}
                onClick={() => {
                  if (crmAdded) return
                  addSkill("CRM")
                  showToast("«کار با CRM» به پروفایلت اضافه شد", "success", {
                    description: "کارفرما نسخه‌ی تازه‌ی پروفایلت رو می‌بینه",
                    action: { label: "برگردون", onClick: () => removeSkill("CRM") },
                  })
                }}
              >
                {crmAdded ? "به پروفایلت اضافه شد" : "افزودن به پروفایل"}
              </TextLink>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InsightTile detail="آخرین بار دیروز ۱۴:۲۰" icon={<Eye strokeWidth={1.8} />} title="دو بار دیده شد" />
              <InsightTile detail="۶ نفر به بررسی رسیدن" icon={<Users strokeWidth={1.8} />} title="۳۴ متقاضی" />
            </div>

            <section aria-label="چیزی که فرستادی" className="mt-3 flex flex-col gap-3">
              <SectionTitle title="چیزی که فرستادی" />
              <Card className="overflow-hidden">
                <button
                  className="ios-press flex w-full items-center gap-3 p-4 text-start outline-none focus-visible:bg-[#f7f7fa]"
                  onClick={() => showToast("پیش‌نمایش رزومه", "default", { description: "همون نسخه‌ای که فرستادی باز میشه" })}
                  type="button"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-tint-red text-[10px] font-bold text-[#d70015]" dir="ltr">
                    PDF
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-6 font-medium text-label" dir="ltr">
                      Sepehr-Saeidi-CV.pdf
                    </span>
                    <span className="block text-[12px] text-label-quaternary">۲۴۰ کیلوبایت • همون نسخه‌ای که فرستادی</span>
                  </span>
                </button>
                <Hairline className="mx-4" />
                <div className="p-4">
                  <Eyebrow>پیام همراه</Eyebrow>
                  <p className="mt-1 line-clamp-2 text-[14px] leading-6 text-label">
                    سلام، سه سال سابقه‌ی فروش حضوری پوشاک دارم و دوست دارم توی تیم شما رشد کنم...
                  </p>
                </div>
                <Hairline className="mx-4" />
                <NavRow
                  icon={<ListChecks strokeWidth={1.8} />}
                  onClick={() => showToast("جواب‌هات به ۳ سؤال کارفرما", "default")}
                  title="جواب سؤال‌های کارفرما"
                  value="۳ سؤال"
                />
              </Card>
            </section>
          </>
        ) : null}

        <Card className="overflow-hidden">
          <NavRow href="/preview/job" icon={<Briefcase strokeWidth={1.8} />} title="دیدن آگهی" value="۱۲ روز تا پایان مهلت" />
        </Card>
      </div>

      <FollowUpSheet
        onOpenChange={setFollowOpen}
        onSent={() => {
          sendFollowUp(nowTime())
          showToast("پیام پیگیری فرستاده شد", "success", {
            description: `${app.brand.name} معمولاً تا ۳ روز جواب می‌ده`,
          })
        }}
        open={followOpen}
      />
      <IosAlert
        cancelLabel="منصرف شدم"
        confirmLabel="پس بگیر"
        description={`رزومه‌ت از لیست ${app.brand.name} حذف میشه و تا ۱۴ روز نمی‌تونی دوباره برای این آگهی درخواست بدی.${
          rich ? " شانس دعوتت ۶۸٪ ـه؛ شاید بهتره چند روز دیگه صبر کنی." : ""
        }`}
        destructive
        onConfirm={confirmWithdraw}
        onOpenChange={setWithdrawOpen}
        open={withdrawOpen}
        title="درخواست رو پس می‌گیری؟"
      />
      <MoreSheet onOpenChange={setMoreOpen} onWithdraw={() => setWithdrawOpen(true)} open={moreOpen} />
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ interview */

function InfoRow({
  icon,
  title,
  detail,
  trailing,
}: {
  icon: React.ReactNode
  title: string
  detail: string
  trailing?: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-tint-blue text-ios-blue [&_svg]:size-[18px]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-6 font-medium text-label">{title}</p>
        <p className="text-[12px] leading-[18px] font-normal text-label-quaternary">{detail}</p>
      </div>
      {trailing}
    </div>
  )
}

export function InviteDetail() {
  const router = useRouter()
  const interview = useApplicationsStore((state) => state.interview)
  const proposedSlots = useApplicationsStore((state) => state.proposedSlots)
  const setInterview = useApplicationsStore((state) => state.setInterview)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [practiceOpen, setPracticeOpen] = useState(false)
  const [declineOpen, setDeclineOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [journeyOpen, setJourneyOpen] = useState(false)
  const confirmed = interview === "confirmed"
  const rescheduled = interview === "rescheduled"

  const confirm = () => {
    setInterview("confirmed")
    showToast("زمان مصاحبه تأیید شد", "success", {
      description: `به ${INVITE.brand.name} خبر دادیم`,
      action: { label: "برگردون", onClick: () => setInterview("pending") },
    })
  }

  const decline = (message: string) => {
    setInterview("declined")
    router.push(APPLICATIONS_BASE)
    showToast(message, "default", {
      description: `به ${INVITE.brand.name} با احترام خبر دادیم`,
      action: { label: "برگردون", onClick: () => setInterview("pending") },
    })
  }

  const questions = showAll ? INVITE.questions : INVITE.questions.slice(0, 3)

  return (
    <DetailFrame
      bar={
        <ActionBar>
          {confirmed ? (
            <div className="ios-swap flex flex-col gap-2" key="confirmed">
              <BarInfo>
                <span className="font-medium text-[#248a3d]">زمان تأیید شد • {INVITE.shortDate}، {INVITE.time}</span>
                <button className="ios-press rounded-md text-[#d70015] outline-none" onClick={() => setCancelOpen(true)} type="button">
                  لغو مصاحبه
                </button>
              </BarInfo>
              <IosButton className="w-full" onClick={() => setRescheduleOpen(true)} size="lg" variant="gray">
                درخواست تغییر زمان
              </IosButton>
            </div>
          ) : rescheduled ? (
            <div className="ios-swap flex flex-col gap-2" key="rescheduled">
              <BarInfo>
                <span className="text-label-tertiary">پیشنهادت: {proposedSlots.join("، ")}</span>
              </BarInfo>
              <IosButton className="w-full" onClick={() => setInterview("pending")} size="lg" variant="gray">
                برگشت به زمان قبلی
              </IosButton>
            </div>
          ) : (
            <div className="ios-swap flex flex-col gap-2" key="pending">
              <BarInfo>
                <span className={cn("font-medium", WARN)}>{INVITE.shortDeadline}</span>
                <button className="ios-press rounded-md text-[#d70015] outline-none" onClick={() => setDeclineOpen(true)} type="button">
                  رد دعوت
                </button>
              </BarInfo>
              <div className="grid grid-cols-2 gap-2.5">
                <IosButton className="w-full" onClick={confirm} size="lg">
                  تأیید زمان
                </IosButton>
                <IosButton className="w-full" onClick={() => setRescheduleOpen(true)} size="lg" variant="gray">
                  زمان دیگه
                </IosButton>
              </div>
            </div>
          )}
        </ActionBar>
      }
      fallback={APPLICATIONS_BASE}
      onMore={() => setMoreOpen(true)}
      subtitle={INVITE.brand.name}
      title={INVITE.title}
    >
      <DetailHero
        brand={INVITE.brand}
        meta={INVITE.meta}
        tags={
          <>
            <Tag tone="green">{faDigits(INVITE.match)}٪ تطابق</Tag>
            <Tag key={interview} tone={confirmed ? "green" : rescheduled ? "gray" : "blue"} className="ios-swap">
              {confirmed ? "مصاحبه قطعی شد" : rescheduled ? "منتظر جواب کارفرما" : (
                <>
                  <CalendarDays aria-hidden="true" className="size-3" strokeWidth={2.2} />
                  دعوت به مصاحبه
                </>
              )}
            </Tag>
          </>
        }
        title={INVITE.title}
      />

      <div className="ios-stagger mt-6 flex flex-col gap-4">
        <Card className="p-4">
          <Eyebrow>{INVITE.sentAt}</Eyebrow>
          <h2 className="mt-1 text-[17px] leading-[27px] font-semibold text-label">
            {INVITE.brand.name} تو رو برای مصاحبه دعوت کرده
          </h2>
          <div className="mt-2 flex flex-col">
            <InfoRow detail="تاریخ" icon={<CalendarDays strokeWidth={1.8} />} title={INVITE.date} />
            <Hairline />
            <InfoRow detail={INVITE.duration} icon={<Clock strokeWidth={1.8} />} title={INVITE.timeRange} />
            <Hairline />
            <InfoRow
              detail="حضوری"
              icon={<MapPin strokeWidth={1.8} />}
              title={INVITE.address}
              trailing={
                <IosButton
                  onClick={() =>
                    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(INVITE.address)}`, "_blank", "noopener")
                  }
                  size="xs"
                  variant="gray"
                >
                  مسیریابی
                </IosButton>
              }
            />
            <Hairline />
            <InfoRow detail={`${INVITE.interviewerRole} • مصاحبه‌کننده`} icon={<UserRound strokeWidth={1.8} />} title={INVITE.interviewer} />
          </div>
          <div className="mt-1 rounded-[16px] bg-grouped p-3.5">
            <Eyebrow>یادداشت کارفرما</Eyebrow>
            <p className="mt-1 text-[14px] leading-6 text-label">{INVITE.note}</p>
          </div>
          <TextLink
            className="mt-2"
            onClick={() => showToast("به تقویمت اضافه شد", "success", { description: `${INVITE.shortDate} • ${INVITE.timeRange}` })}
          >
            افزودن به تقویم
          </TextLink>
        </Card>

        <div className="rounded-[22px] bg-[#eef4ff] p-4">
          <Eyebrow>آماده‌ی مصاحبه شو</Eyebrow>
          <h2 className="mt-1 text-[17px] leading-[27px] font-semibold text-label">۵ سؤالی که احتمالاً ازت می‌پرسن</h2>
          <ol className="mt-3 flex flex-col gap-3 rounded-[16px] bg-white/70 p-3.5">
            {questions.map((question, index) => (
              <li className={cn("flex items-start gap-2.5", index >= 3 && "ios-swap")} key={question}>
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-tint-blue text-[12px] font-semibold text-ios-blue">
                  {faDigits(index + 1)}
                </span>
                <span className="text-[14px] leading-6 text-label">{question}</span>
              </li>
            ))}
            {!showAll ? (
              <li>
                <TextLink onClick={() => setShowAll(true)} tone="gray">
                  و ۲ سؤال دیگه
                </TextLink>
              </li>
            ) : null}
          </ol>
          <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-[19px] text-label-tertiary">{INVITE.tip}</p>
          <button
            className="ios-press mt-3 inline-flex h-10 items-center rounded-full bg-white px-4 text-[13px] font-medium text-ios-blue outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={() => setPracticeOpen(true)}
            type="button"
          >
            تمرین با دستیار • ۱۰ دقیقه
          </button>
        </div>

        <Card className="overflow-hidden">
          <NavRow icon={<ListOrdered strokeWidth={1.8} />} onClick={() => setJourneyOpen(true)} title="مسیر درخواست" value="۴ از ۵ مرحله" />
        </Card>
      </div>

      <RescheduleSheet onOpenChange={setRescheduleOpen} open={rescheduleOpen} />
      <PracticeSheet onOpenChange={setPracticeOpen} open={practiceOpen} />
      <IosAlert
        cancelLabel="منصرف شدم"
        confirmLabel="رد دعوت"
        description={`به ${INVITE.brand.name} خبر می‌دیم که نمی‌تونی بیای. اگه فقط زمانش جور نیست، «زمان دیگه» رو بزن.`}
        destructive
        onConfirm={() => decline("دعوت رد شد")}
        onOpenChange={setDeclineOpen}
        open={declineOpen}
        title="دعوت رو رد می‌کنی؟"
      />
      <IosAlert
        cancelLabel="منصرف شدم"
        confirmLabel="لغو مصاحبه"
        description="کارفرما زمانی که برات نگه داشته رو آزاد می‌کنه. این کار برگشت‌پذیر نیست."
        destructive
        onConfirm={() => decline("مصاحبه لغو شد")}
        onOpenChange={setCancelOpen}
        open={cancelOpen}
        title="مصاحبه رو لغو می‌کنی؟"
      />
      <MoreSheet onOpenChange={setMoreOpen} open={moreOpen} />
      <Sheet onOpenChange={setJourneyOpen} open={journeyOpen} subtitle={INVITE.brand.name} title="مسیر درخواست">
        <Card className="p-4">
          <Timeline
            steps={[
              { title: "ارسال شد", detail: "۱۴ آذر • ۰۹:۲۰", state: "done" },
              { title: "کارفرما رزومه‌ت رو دید", detail: "۱۵ آذر", state: "done" },
              { title: "بررسی شد", detail: "۱۸ آذر", state: "done" },
              {
                title: confirmed ? "مصاحبه قطعی شد" : "دعوت به مصاحبه",
                detail: `${INVITE.shortDate} • ${INVITE.time}`,
                state: "current",
              },
              { title: "نتیجه", detail: "معمولاً تا یه هفته بعد از مصاحبه", state: "todo" },
            ]}
          />
        </Card>
      </Sheet>
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ rejected */

function SimilarCarousel() {
  return (
    <section aria-label="اینجا شانس بیشتری داری" className="flex flex-col gap-3">
      <SectionTitle title="اینجا شانس بیشتری داری" trailing={<Link className="font-medium text-ios-blue" href="/preview/jobs">همه</Link>} />
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
        {SIMILAR.map((job) => (
          <Link
            className="ios-press w-[170px] shrink-0 snap-start rounded-[22px] bg-white p-4 shadow-ios-card outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            href="/preview/job"
            key={job.id}
          >
            <div className="flex items-start justify-between">
              <LetterBadge brand={job.brand} size={36} />
              <Tag tone="green">{faDigits(job.match)}٪ تطابق</Tag>
            </div>
            <p className="mt-3 line-clamp-2 min-h-12 text-[15px] leading-6 font-semibold text-label">{job.title}</p>
            <p className="mt-1 text-[12px] text-label-tertiary">
              {job.brand.name} • {job.place}
            </p>
            <p className="mt-2 text-[13px] font-medium text-[#248a3d]">{job.salary}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function RejectedDetail() {
  const addedSkills = useApplicationsStore((state) => state.addedSkills)
  const addSkill = useApplicationsStore((state) => state.addSkill)
  const [alerts, setAlerts] = useState(false)
  const [summarized, setSummarized] = useState(false)
  const crmAdded = addedSkills.includes("CRM")

  return (
    <DetailFrame
      bar={
        <ActionBar>
          <BarInfo>
            <span className="text-label-quaternary">نتیجه: {REJECTED.date}</span>
            <span className="text-label-quaternary">توی بایگانی</span>
          </BarInfo>
          <IosButton asChild className="w-full" size="lg">
            <Link href="/preview/jobs">دیدن آگهی‌های مشابه</Link>
          </IosButton>
        </ActionBar>
      }
      fallback={`${APPLICATIONS_BASE}?tab=archive`}
      subtitle={REJECTED.brand.name}
      title={REJECTED.title}
    >
      <DetailHero brand={REJECTED.brand} meta={REJECTED.meta} tags={<Tag tone="red">انتخاب نشدی</Tag>} title={REJECTED.title} />
      <div className="ios-stagger mt-6 flex flex-col gap-5">
        <Card className="p-4">
          <h2 className="text-[17px] leading-[26px] font-semibold text-label">این بار انتخاب نشدی</h2>
          <p className="mt-1 text-[13px] leading-[22px] text-label-tertiary">
            کارفرما ۱۰ آذر با یه متقاضی دیگه جلو رفت. این برای همه پیش میاد و چیزی از ارزش کار تو کم نمی‌کنه.
          </p>
          <div className="mt-4 grid grid-cols-4 text-center">
            {[STAGE_LABELS[0], STAGE_LABELS[1], STAGE_LABELS[2], STAGE_LABELS[4]].map((label, index) => (
              <div className="flex flex-col items-center gap-1.5" key={label}>
                <span
                  className={cn(
                    "ios-pop inline-flex size-7 items-center justify-center rounded-full text-white",
                    index === 3 ? "bg-tint-red text-[#d70015]" : "bg-ios-green",
                  )}
                  style={{ animationDelay: `${200 + index * 90}ms` }}
                >
                  {index === 3 ? <X className="size-3.5" strokeWidth={3} /> : <Check className="size-3.5" strokeWidth={3} />}
                </span>
                <span className="text-[11px] text-label-tertiary">{label === "دیده شد" ? "دیده شد" : label}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="rounded-[22px] bg-[#eef4ff] p-4">
          <Eyebrow>تحلیل دستیار</Eyebrow>
          <h2 className="mt-1 text-[17px] leading-[27px] font-semibold text-label">چی می‌تونست بهتر باشه؟</h2>
          <ul className="mt-3 flex flex-col gap-4 rounded-[16px] bg-white/70 p-3.5">
            <Reason
              action={
                <TextLink className={cn(crmAdded && "text-[#248a3d]")} onClick={() => !crmAdded && addSkill("CRM")}>
                  {crmAdded ? "به پروفایلت اضافه شد" : "افزودن مهارت"}
                </TextLink>
              }
              kind="add"
            >
              این آگهی «۲ سال کار با CRM» می‌خواست و توی پروفایلت اشاره‌ای بهش نشده.
            </Reason>
            <Reason
              action={
                <TextLink
                  className={cn(summarized && "text-[#248a3d]")}
                  onClick={() => {
                    setSummarized(true)
                    showToast("نسخه‌ی یک‌صفحه‌ای آماده شد", "success", { description: "قبل از ذخیره، یه نگاه بهش بنداز" })
                  }}
                >
                  {summarized ? "نسخه‌ی کوتاه آماده‌ست" : "خلاصه‌اش کن با دستیار"}
                </TextLink>
              }
              kind="add"
            >
              رزومه‌ت دو صفحه‌ست؛ برای این نقش، یه صفحه‌ی خلاصه بهتر جواب می‌ده.
            </Reason>
            <Reason
              action={
                <TextLink className={cn(alerts && "text-[#248a3d]")} onClick={() => setAlerts(true)}>
                  {alerts ? "اعلان روشن شد" : "روشن کردن اعلان آگهی‌های تازه"}
                </TextLink>
              }
              kind="add"
            >
              ۳ روز بعد از انتشار فرستادی؛ بیشتر دعوت‌ها مال ۲۴ ساعت اوله.
            </Reason>
          </ul>
          <p className="mt-3 text-[11px] leading-[17px] text-label-quaternary">کارفرما دلیلی ثبت نکرده؛ این تحلیل بر اساس آگهی و پروفایلته.</p>
        </div>

        <SimilarCarousel />
      </div>
    </DetailFrame>
  )
}

/** Closed or withdrawn archive items: a quiet summary, nothing to act on but finding the next one. */
export function ArchivedDetail({ app }: { app: ArchivedApplication }) {
  const message =
    app.outcome === "closed"
      ? "کارفرما قبل از بررسی همه‌ی درخواست‌ها آگهی رو بست. رزومه‌ت هنوز توی پروفایلت آماده‌ی آگهی بعدیه."
      : "این درخواست رو خودت پس گرفتی. اگه نظرت عوض شد، بعد از ۱۴ روز می‌تونی دوباره بفرستی."
  return (
    <DetailFrame
      bar={
        <ActionBar>
          <BarInfo>
            <span className="text-label-quaternary">{app.date}</span>
            <span className="text-label-quaternary">توی بایگانی</span>
          </BarInfo>
          <IosButton asChild className="w-full" size="lg">
            <Link href="/preview/jobs">دیدن آگهی‌های مشابه</Link>
          </IosButton>
        </ActionBar>
      }
      fallback={`${APPLICATIONS_BASE}?tab=archive`}
      subtitle={app.brand.name}
      title={app.title}
    >
      <DetailHero brand={app.brand} meta={[app.brand.name]} tags={<Tag tone="gray">{OUTCOME_LABEL[app.outcome]}</Tag>} title={app.title} />
      <div className="ios-stagger mt-6 flex flex-col gap-5">
        <Card className="p-4">
          <h2 className="text-[17px] leading-[26px] font-semibold text-label">{OUTCOME_LABEL[app.outcome]}</h2>
          <p className="mt-1 text-[13px] leading-[22px] text-label-tertiary">{message}</p>
        </Card>
        <SimilarCarousel />
      </div>
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ offer */

export function OfferDetail() {
  const router = useRouter()
  const offer = useApplicationsStore((state) => state.offer)
  const setOffer = useApplicationsStore((state) => state.setOffer)
  const [acceptOpen, setAcceptOpen] = useState(false)
  const [declineOpen, setDeclineOpen] = useState(false)
  const accepted = offer === "accepted"

  return (
    <DetailFrame
      bar={
        <ActionBar>
          {accepted ? (
            <div className="ios-swap flex flex-col gap-2" key="accepted">
              <BarInfo>
                <span className="font-medium text-[#248a3d]">پیشنهاد رو قبول کردی • شروع ۱ دی</span>
              </BarInfo>
              <IosButton
                className="w-full"
                onClick={() => showToast("گفتگو با کارفرما", "default", { description: "پیام‌هات مستقیم به منابع انسانی می‌رسه" })}
                size="lg"
                variant="gray"
              >
                گفتگو با کارفرما
              </IosButton>
            </div>
          ) : (
            <div className="ios-swap flex flex-col gap-2" key="pending">
              <BarInfo>
                <span className={cn("font-medium", WARN)}>مهلت جواب: تا ۲۵ آذر</span>
                <button className="ios-press rounded-md text-[#d70015] outline-none" onClick={() => setDeclineOpen(true)} type="button">
                  رد پیشنهاد
                </button>
              </BarInfo>
              <div className="grid grid-cols-2 gap-2.5">
                <IosButton className="w-full" onClick={() => setAcceptOpen(true)} size="lg">
                  قبول پیشنهاد
                </IosButton>
                <IosButton
                  className="w-full"
                  onClick={() => showToast("گفتگو با کارفرما", "default", { description: "قبل از جواب، هر سؤالی داری بپرس" })}
                  size="lg"
                  variant="gray"
                >
                  گفتگو با کارفرما
                </IosButton>
              </div>
            </div>
          )}
        </ActionBar>
      }
      fallback={APPLICATIONS_BASE}
      subtitle={OFFER.brand.name}
      title="پیشنهاد کاری"
    >
      <div className="ios-stagger mt-6 flex flex-col items-center text-center">
        <SuccessMark size={72} />
        <h1 className="mt-5 text-[24px] leading-[36px] font-bold text-label">
          {accepted ? "مبارکه سپهر! به تیم خوش اومدی" : "تبریک سپهر! پیشنهاد کاری گرفتی"}
        </h1>
        <p className="mt-1 text-[14px] leading-6 text-label-tertiary">
          {accepted ? "قراردادت تا فردا برات فرستاده میشه." : `${OFFER.brand.name} می‌خواد باهات همکاری کنه.`}
        </p>
      </div>

      <div className="ios-stagger mt-6 flex flex-col gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <LetterBadge brand={OFFER.brand} size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-[16px] leading-6 font-semibold text-label">{OFFER.title}</p>
              <p className="text-[12px] text-label-tertiary">
                {OFFER.brand.name} • {OFFER.place}
              </p>
            </div>
            <Tag tone="green">{accepted ? "قبول کردی" : "پیشنهاد کاری"}</Tag>
          </div>
          <dl className="mt-2">
            {OFFER.rows.map((row) => (
              <div className="flex items-center justify-between gap-3 border-t border-[rgb(60_60_67/0.08)] py-3.5" key={row.label}>
                <dt className="text-[13px] text-label-tertiary">{row.label}</dt>
                <dd className={cn("text-[15px] font-semibold", row.warn && !accepted ? WARN : "text-label")}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="rounded-[22px] bg-[#eef4ff] p-4">
          <Eyebrow>این پیشنهاد چطوره؟</Eyebrow>
          <div className="mt-3 rounded-[16px] bg-white/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[16px] font-semibold text-label">۸٪ بالاتر از میانه‌ی بازار</p>
              <Tag tone="green">بالاتر از میانه</Tag>
            </div>
            <div className="relative mt-5 h-1.5 rounded-full bg-[#e5e5ea]">
              <span className="ios-fill-bar absolute inset-y-0 right-[35%] left-[30%] rounded-full bg-ios-blue/30" />
              <span
                className="ios-pop absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 border-white bg-ios-blue shadow"
                style={{ right: "50%", animationDelay: "700ms" }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-label-quaternary">
              <span>۲۰م</span>
              <span className="font-medium text-ios-blue">۲۶م • این پیشنهاد</span>
              <span>۳۲م</span>
            </div>
            <p className="mt-3 text-[11px] text-label-quaternary">بر اساس ۳۱۸ آگهی «کارشناس فروش حضوری» توی تهران</p>
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            <Reason kind="ok">بیمه از روز اول و پورسانت ماهانه؛ از ۷۰٪ آگهی‌های مشابه بهتره.</Reason>
            <Reason
              action={
                <TextLink onClick={() => showToast("پیش‌نویس پیام مذاکره آماده شد", "success", { description: "قبل از ارسال ویرایشش کن" })}>
                  پیام مذاکره رو برام بنویس
                </TextLink>
              }
              kind="add"
            >
              اگه بخوای مذاکره کنی، ۲۸ میلیون عدد منطقی‌ایه.
            </Reason>
          </ul>
        </div>
      </div>

      <IosAlert
        cancelLabel="هنوز نه"
        confirmLabel="قبول می‌کنم"
        description={`به ${OFFER.brand.name} خبر می‌دیم و بقیه‌ی درخواست‌های فعالت سر جاشون می‌مونن.`}
        onConfirm={() => {
          setOffer("accepted")
          window.scrollTo({ top: 0, behavior: "smooth" })
        }}
        onOpenChange={setAcceptOpen}
        open={acceptOpen}
        title="پیشنهاد رو قبول می‌کنی؟"
      />
      <IosAlert
        cancelLabel="منصرف شدم"
        confirmLabel="رد پیشنهاد"
        description="با احترام به کارفرما خبر می‌دیم. این کار برگشت‌پذیر نیست."
        destructive
        onConfirm={() => {
          setOffer("declined")
          router.push(`${APPLICATIONS_BASE}?tab=archive`)
          showToast("پیشنهاد رد شد", "default", { description: "رفت توی بایگانی" })
        }}
        onOpenChange={setDeclineOpen}
        open={declineOpen}
        title="پیشنهاد رو رد می‌کنی؟"
      />
    </DetailFrame>
  )
}

/* ------------------------------------------------------------ router */

export function ApplicationDetail({ id, view }: { id: string | null; view: string | null }) {
  const withdrawn = useApplicationsStore((state) => state.withdrawn)
  if (view === "offer") return <OfferDetail />
  const taken = ACTIVE_APPLICATIONS.find((app) => app.id === id && withdrawn.includes(app.id))
  if (taken)
    return <ArchivedDetail app={{ id: taken.id, title: taken.title, brand: taken.brand, date: "امروز", outcome: "withdrawn" }} />
  if (id === INVITE.id) return <InviteDetail />
  if (id === REJECTED.id) return <RejectedDetail />
  const archived = ARCHIVED_APPLICATIONS.find((app) => app.id === id)
  if (archived) return <ArchivedDetail app={archived} />
  const active = ACTIVE_APPLICATIONS.find((app) => app.id === id) ?? ACTIVE_APPLICATIONS[0]
  return <ReviewDetail app={active} />
}
