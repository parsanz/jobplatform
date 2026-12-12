"use client"

import { useState } from "react"
import Link from "next/link"
import { CalendarDays, ChevronLeft, Clock, FileText, MapPin, RotateCw, WifiOff } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Spinner } from "@/components/ios/sheet"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import {
  ACTIVE_APPLICATIONS,
  APPLICATION_BASE,
  ARCHIVED_APPLICATIONS,
  BRANDS,
  INVITE,
  OUTCOME_LABEL,
  PICKS_BASE,
  SIMILAR,
  type ActiveApplication,
  type ArchivedApplication,
} from "./applications-data"
import { useApplicationsStore } from "./applications-store"
import { Card, Eyebrow, HERO_BACKDROP, Hairline, LetterBadge, SectionTitle, StageBar, Tag, WARN } from "./applications-ui"
import { RescheduleSheet } from "./application-sheets"

type Tab = "active" | "archive"

function ScreenFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-32">
      <ProfileBackdrop className={HERO_BACKDROP} />
      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(20px,env(safe-area-inset-top))] lg:pt-10">{children}</div>
    </div>
  )
}

function LargeTitle({ subtitle }: { subtitle: string }) {
  return (
    <header className="ios-enter pt-2">
      <h1 className="text-[34px] leading-[44px] font-bold text-label">درخواست‌ها</h1>
      <p className="mt-0.5 text-[14px] leading-[22px] font-normal text-label-tertiary">{subtitle}</p>
    </header>
  )
}

/* -------------------------------------------------------------- entry card */

function FreshPicksCard() {
  const picks = [
    { title: "کارشناس فروش سازمانی", brand: BRANDS.ava, time: "۲ ساعت پیش", match: 87 },
    { title: "مشاور فروش حضوری", brand: BRANDS.setare, time: "۵ ساعت پیش", match: 83 },
  ]
  return (
    <Link
      className="group block rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
      href={PICKS_BASE}
    >
      <Card className="ios-press p-4 group-active:scale-[0.985]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[17px] leading-[26px] font-semibold text-label">۴ فرصت تازه برای تو</p>
            <p className="mt-0.5 text-[13px] leading-5 font-normal text-label-tertiary">از دیروز منتشر شدن و با رزومه‌ت جورن</p>
          </div>
          <ChevronLeft
            aria-hidden="true"
            className="mt-1 size-5 text-label-faint transition-transform duration-300 ease-ios [@media(hover:hover)]:group-hover:-translate-x-0.5"
            strokeWidth={2}
          />
        </div>
        <div className="mt-3 flex flex-col rounded-[16px] bg-[#eef4ff] px-3">
          {picks.map((pick, index) => (
            <div className={cn("flex items-center gap-3 py-3", index > 0 && "border-t border-[rgb(0_122_255/0.08)]")} key={pick.title}>
              <LetterBadge brand={pick.brand} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] leading-[22px] font-medium text-label">{pick.title}</p>
                <p className="text-[12px] leading-[18px] font-normal text-label-tertiary">
                  {pick.brand.name} • {pick.time}
                </p>
              </div>
              <Tag tone="green">{faDigits(pick.match)}٪ تطابق</Tag>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] font-medium text-ios-blue">بررسی و درخواست</span>
          <span className="text-[12px] font-normal text-label-quaternary">و ۲ آگهی دیگه</span>
        </div>
      </Card>
    </Link>
  )
}

/* -------------------------------------------------------------- invite card */

function InviteCard({ onReschedule }: { onReschedule: () => void }) {
  const interview = useApplicationsStore((state) => state.interview)
  const setInterview = useApplicationsStore((state) => state.setInterview)
  const confirmed = interview === "confirmed"
  const rescheduled = interview === "rescheduled"

  const confirm = () => {
    setInterview("confirmed")
    showToast("زمان مصاحبه تأیید شد", "success", {
      description: `به ${INVITE.brand.name} خبر دادیم`,
      action: { label: "برگردون", onClick: () => setInterview("pending") },
    })
  }

  return (
    <Card className="p-4">
      <Link
        className="ios-press -m-2 flex items-start gap-3 rounded-[16px] p-2 outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        href={`${APPLICATION_BASE}?id=${INVITE.id}`}
      >
        <LetterBadge brand={INVITE.brand} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-[26px] font-semibold text-label">{INVITE.title}</p>
          <p className="text-[13px] leading-5 font-normal text-label-tertiary">
            {INVITE.brand.name} • تهران
          </p>
        </div>
        <Tag tone={confirmed ? "green" : rescheduled ? "gray" : "blue"}>
          {confirmed ? "مصاحبه قطعی شد" : rescheduled ? "منتظر جواب کارفرما" : (
            <>
              <CalendarDays aria-hidden="true" className="size-3" strokeWidth={2.2} />
              دعوت به مصاحبه
            </>
          )}
        </Tag>
      </Link>

      <div className="mt-3 flex flex-col gap-2.5 rounded-[16px] bg-grouped p-3.5">
        <p className="flex items-center gap-2 text-[15px] leading-6 font-medium text-label">
          <CalendarDays aria-hidden="true" className="size-[18px] text-label-tertiary" strokeWidth={1.8} />
          {INVITE.shortDate} • ساعت {INVITE.time}
        </p>
        <p className="flex items-center gap-2 text-[13px] leading-5 font-normal text-label-secondary">
          <MapPin aria-hidden="true" className="size-[18px] text-label-tertiary" strokeWidth={1.8} />
          حضوری • {INVITE.shortAddress}
        </p>
      </div>

      <div className="grid transition-[grid-template-rows] duration-500 ease-ios" style={{ gridTemplateRows: "1fr" }}>
        <div className="min-h-0">
          {confirmed ? (
            <div className="ios-swap mt-3 flex items-center justify-between gap-3 text-[12px] leading-[19px]">
              <span className="font-medium text-[#248a3d]">زمان تأیید شد • یه روز قبلش یادآوری می‌کنیم</span>
              <Link className="font-medium text-ios-blue" href={`${APPLICATION_BASE}?id=${INVITE.id}`}>
                جزئیات
              </Link>
            </div>
          ) : rescheduled ? (
            <p className="ios-swap mt-3 text-[12px] leading-[19px] font-normal text-label-tertiary">
              ۲ زمان پیشنهادی فرستادی؛ جواب کارفرما همین‌جا میاد
            </p>
          ) : (
            <div className="ios-swap">
              <p className={cn("mt-3 flex items-center gap-1.5 text-[12px] leading-[19px] font-medium", WARN)}>
                <Clock aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
                {INVITE.deadline}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <IosButton className="w-full" onClick={confirm} size="md">
                  تأیید زمان
                </IosButton>
                <IosButton className="w-full" onClick={onReschedule} size="md" variant="gray">
                  زمان دیگه
                </IosButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------ active rows */

function ActiveRow({ app, collapsed, first }: { app: ActiveApplication; collapsed: boolean; first: boolean }) {
  return (
    <div aria-hidden={collapsed} className="ios-collapse" data-collapsed={collapsed} inert={collapsed}>
      <div>
        <Link
          className="ios-press relative flex items-start gap-3 px-4 py-4 outline-none transition-colors duration-200 focus-visible:bg-[#f7f7fa] active:bg-[#f7f7fa] [@media(hover:hover)]:hover:bg-[#fafafc]"
          href={`${APPLICATION_BASE}?id=${app.id}`}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-x-4 top-0 h-px bg-[rgb(60_60_67/0.08)] transition-opacity duration-300",
              first ? "opacity-0" : "opacity-100",
            )}
          />
          <LetterBadge brand={app.brand} size={44} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-[16px] leading-6 font-semibold text-label">{app.title}</p>
              <span className="shrink-0 pt-0.5 text-[12px] font-normal text-label-quaternary">{app.time}</span>
            </div>
            <p className="text-[13px] leading-5 font-normal text-label-tertiary">
              {app.brand.name} • {app.place}
            </p>
            <StageBar className="mt-3" muted={app.stage === 1} stage={app.stage} />
            <div className="mt-2 flex items-center justify-between gap-2 text-[12px] leading-[18px]">
              <span className={cn("shrink-0 font-medium whitespace-nowrap", app.stage === 1 ? "text-label-secondary" : "text-ios-blue")}>{app.status}</span>
              {app.hint ? <span className="min-w-0 truncate font-normal text-label-quaternary">{app.hint}</span> : null}
            </div>
          </div>
          <ChevronLeft aria-hidden="true" className="mt-3 size-[18px] shrink-0 text-label-faint" strokeWidth={2} />
        </Link>
      </div>
    </div>
  )
}

function ActiveTab({ onReschedule }: { onReschedule: () => void }) {
  const withdrawn = useApplicationsStore((state) => state.withdrawn)
  const interview = useApplicationsStore((state) => state.interview)
  const visible = ACTIVE_APPLICATIONS.filter((app) => !withdrawn.includes(app.id))
  const firstVisible = visible[0]?.id

  return (
    <div className="ios-stagger flex flex-col gap-7">
      <FreshPicksCard />

      <section aria-label="منتظر جواب تو" className="flex flex-col gap-3">
        <SectionTitle title={interview === "pending" ? "منتظر جواب تو" : "مصاحبه‌ی پیش رو"} />
        <InviteCard onReschedule={onReschedule} />
      </section>

      <section aria-label="در جریان" className="flex flex-col gap-3">
        <SectionTitle title="در جریان" trailing={`${faDigits(visible.length)} درخواست`} />
        <Card className="overflow-hidden">
          {ACTIVE_APPLICATIONS.map((app) => (
            <ActiveRow app={app} collapsed={withdrawn.includes(app.id)} first={app.id === firstVisible} key={app.id} />
          ))}
        </Card>
      </section>

      <p className="pb-2 text-center text-[12px] leading-[18px] font-normal text-label-quaternary">
        درخواست‌های تموم‌شده خودکار میرن توی بایگانی
      </p>
    </div>
  )
}

/* ------------------------------------------------------------ archive tab */

function ArchiveRow({ app, first }: { app: ArchivedApplication; first: boolean }) {
  return (
    <Link
      className="ios-press relative flex items-start gap-3 px-4 py-4 outline-none transition-colors duration-200 focus-visible:bg-[#f7f7fa] active:bg-[#f7f7fa] [@media(hover:hover)]:hover:bg-[#fafafc]"
      href={`${APPLICATION_BASE}?id=${app.id}`}
    >
      {!first ? <Hairline className="absolute inset-x-4 top-0" /> : null}
      <LetterBadge brand={app.brand} size={44} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-[16px] leading-6 font-semibold text-label">{app.title}</p>
          <span className="shrink-0 pt-0.5 text-[12px] font-normal text-label-quaternary">{app.date}</span>
        </div>
        <p className="text-[13px] leading-5 font-normal text-label-tertiary">{app.brand.name}</p>
        <div className="mt-2 flex items-center gap-2">
          <Tag tone={app.outcome === "rejected" ? "red" : "gray"}>{OUTCOME_LABEL[app.outcome]}</Tag>
          {app.hint ? <span className="text-[12px] font-normal text-ios-blue">{app.hint}</span> : null}
        </div>
      </div>
      <ChevronLeft aria-hidden="true" className="mt-3 size-[18px] shrink-0 text-label-faint" strokeWidth={2} />
    </Link>
  )
}

function ArchiveTab() {
  const withdrawn = useApplicationsStore((state) => state.withdrawn)
  const addedSkills = useApplicationsStore((state) => state.addedSkills)
  const addSkill = useApplicationsStore((state) => state.addSkill)
  const removeSkill = useApplicationsStore((state) => state.removeSkill)
  const crmAdded = addedSkills.includes("CRM")

  const justWithdrawn: ArchivedApplication[] = ACTIVE_APPLICATIONS.filter((app) => withdrawn.includes(app.id)).map((app) => ({
    id: app.id,
    title: app.title,
    brand: app.brand,
    date: "امروز",
    outcome: "withdrawn",
  }))
  const rows = [...justWithdrawn, ...ARCHIVED_APPLICATIONS]

  return (
    <div className="ios-stagger flex flex-col gap-7">
      <Card className="p-4">
        <Eyebrow>از درخواست‌های قبلیت</Eyebrow>
        <p className="mt-1 text-[16px] leading-[26px] font-semibold text-label">
          توی ۲ تا از این ۳ درخواست، «کار با CRM» جزو شرط‌ها بود.
        </p>
        <p className="mt-1 text-[13px] leading-[22px] font-normal text-label-tertiary">
          با اضافه کردنش به پروفایل، شانس دعوتت برای آگهی‌های مشابه حدود ۱۲٪ بیشتر میشه.
        </p>
        <button
          aria-pressed={crmAdded}
          className={cn(
            "ios-press mt-3 inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium outline-none",
            "transition-[background-color,color] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
            crmAdded ? "bg-tint-green text-[#248a3d]" : "bg-tint-blue text-ios-blue",
          )}
          onClick={() => {
            if (crmAdded) return
            addSkill("CRM")
            showToast("«کار با CRM» به پروفایلت اضافه شد", "success", {
              action: { label: "برگردون", onClick: () => removeSkill("CRM") },
            })
          }}
          type="button"
        >
          {crmAdded ? "به پروفایلت اضافه شد" : "افزودن مهارت CRM"}
        </button>
      </Card>

      <section aria-label="بایگانی" className="flex flex-col gap-3">
        <SectionTitle title="تموم‌شده‌ها" trailing={`${faDigits(rows.length)} درخواست`} />
        <Card className="overflow-hidden">
          {rows.map((app, index) => (
            <ArchiveRow app={app} first={index === 0} key={app.id} />
          ))}
        </Card>
      </section>

      <p className="pb-2 text-center text-[12px] leading-[18px] font-normal text-label-quaternary">
        درخواست‌های بایگانی بعد از ۶ ماه خودکار پاک میشن
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ screen */

export function ApplicationsScreen({ initialTab = "active" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const withdrawn = useApplicationsStore((state) => state.withdrawn)
  const interview = useApplicationsStore((state) => state.interview)

  const activeCount = ACTIVE_APPLICATIONS.length - withdrawn.length + 1
  const archiveCount = ARCHIVED_APPLICATIONS.length + withdrawn.length
  const subtitle =
    interview === "pending"
      ? `${faDigits(activeCount)} درخواست فعال • یکی منتظر جواب توئه`
      : `${faDigits(activeCount)} درخواست فعال • مصاحبه‌ی بعدی ${INVITE.shortDate}`

  return (
    <ScreenFrame>
      <LargeTitle subtitle={subtitle} />
      <SegmentedControl
        className="ios-enter mt-4 [animation-delay:60ms]"
        label="نوع درخواست‌ها"
        onValueChange={setTab}
        options={[
          { value: "active", label: `فعال ${faDigits(activeCount)}` },
          { value: "archive", label: `بایگانی ${faDigits(archiveCount)}` },
        ]}
        value={tab}
      />
      <div className="mt-5" key={tab}>
        {tab === "active" ? <ActiveTab onReschedule={() => setRescheduleOpen(true)} /> : <ArchiveTab />}
      </div>
      <RescheduleSheet onOpenChange={setRescheduleOpen} open={rescheduleOpen} />
    </ScreenFrame>
  )
}

/* ------------------------------------------------------------------ states */

export function ApplicationsEmpty() {
  return (
    <ScreenFrame>
      <LargeTitle subtitle="اینجا وضعیت همه‌ی درخواست‌هات رو می‌بینی" />
      <div className="ios-stagger mt-10 flex flex-col items-center text-center">
        <span className="inline-flex size-20 items-center justify-center rounded-full bg-white text-ios-blue shadow-ios-card">
          <FileText aria-hidden="true" className="size-9" strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 text-[22px] leading-[34px] font-semibold text-label">هنوز درخواستی نفرستادی</h2>
        <p className="mt-2 max-w-[300px] text-[14px] leading-6 font-normal text-label-tertiary">
          برای هر آگهی که رزومه بفرستی، از دیده شدن تا جواب نهایی همین‌جا دنبالش می‌کنی.
        </p>
      </div>
      <section aria-label="شروع با این‌ها" className="ios-stagger mt-8 flex flex-col gap-3">
        <SectionTitle title="شروع با این‌ها" trailing="با رزومه‌ت جورن" />
        <Card className="overflow-hidden">
          {SIMILAR.map((job, index) => (
            <Link
              className="ios-press relative flex items-center gap-3 px-4 py-3.5 outline-none focus-visible:bg-[#f7f7fa] active:bg-[#f7f7fa]"
              href="/preview/job"
              key={job.id}
            >
              {index > 0 ? <Hairline className="absolute inset-x-4 top-0" /> : null}
              <LetterBadge brand={job.brand} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-6 font-medium text-label">{job.title}</p>
                <p className="text-[12px] leading-[18px] font-normal text-label-tertiary">
                  {job.brand.name} • {job.place}
                </p>
              </div>
              <Tag tone="green">{faDigits(job.match)}٪</Tag>
            </Link>
          ))}
        </Card>
        <IosButton asChild className="mt-3 w-full" size="lg">
          <Link href="/preview/jobs">دیدن همه‌ی آگهی‌ها</Link>
        </IosButton>
      </section>
    </ScreenFrame>
  )
}

export function ApplicationsSkeleton() {
  return (
    <ScreenFrame>
      <div aria-busy="true" aria-label="در حال بارگذاری درخواست‌ها" className="pt-2">
        <div className="ios-skeleton h-11 w-44 rounded-xl" />
        <div className="ios-skeleton mt-2 h-5 w-60 rounded-md" />
        <div className="ios-skeleton mt-4 h-9 rounded-full" />
        <div className="ios-skeleton mt-5 h-[230px] rounded-[22px]" />
        <div className="ios-skeleton mt-7 h-7 w-36 rounded-lg" />
        <div className="ios-skeleton mt-3 h-[250px] rounded-[22px]" />
        <div className="ios-skeleton mt-7 h-7 w-28 rounded-lg" />
        <div className="mt-3 flex flex-col gap-px overflow-hidden rounded-[22px]">
          {[0, 1, 2].map((item) => (
            <div className="flex gap-3 bg-white p-4" key={item}>
              <div className="ios-skeleton size-11 rounded-xl" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="ios-skeleton h-5 w-40 rounded-md" />
                <div className="ios-skeleton h-4 w-28 rounded-md" />
                <div className="ios-skeleton mt-1 h-1 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScreenFrame>
  )
}

export function ApplicationsError({ onRetry }: { onRetry: () => void }) {
  const [retrying, setRetrying] = useState(false)
  return (
    <ScreenFrame>
      <LargeTitle subtitle="آخرین وضعیت ذخیره‌شده: امروز ۰۹:۱۵" />
      <div className="ios-enter flex flex-col items-center px-4 pt-[110px] text-center" role="alert">
        <span className="inline-flex size-20 items-center justify-center rounded-full bg-white text-label-quaternary">
          <WifiOff aria-hidden="true" className="size-9" strokeWidth={1.8} />
        </span>
        <h2 className="mt-5 text-[20px] leading-[31px] font-semibold text-label">درخواست‌هات بارگذاری نشد</h2>
        <p className="mt-2 max-w-[300px] text-[14px] leading-6 font-normal text-label-tertiary">
          اتصال اینترنتت رو چک کن؛ چیزی از درخواست‌هات از دست نرفته.
        </p>
        <IosButton
          aria-busy={retrying}
          className="mt-6 h-12 rounded-3xl px-[22px] text-[15px]"
          disabled={retrying}
          onClick={() => {
            setRetrying(true)
            window.setTimeout(onRetry, 900)
          }}
          variant="gray"
        >
          {retrying ? <Spinner className="size-4" /> : <RotateCw aria-hidden="true" className="size-4!" strokeWidth={2} />}
          {retrying ? "در حال تلاش…" : "دوباره امتحان کن"}
        </IosButton>
      </div>
    </ScreenFrame>
  )
}
