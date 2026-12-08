"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Bell,
  BellRing,
  BookOpen,
  Bookmark,
  CalendarDays,
  ChartNoAxesColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Gift,
  GraduationCap,
  MapPin,
  MessageSquareReply,
  Navigation,
  Percent,
  Plus,
  RotateCw,
  Share,
  Shield,
  ShieldCheck,
  Tag,
  TrainFront,
  UserRound,
  Users,
  Utensils,
  WifiOff,
  Zap,
} from "lucide-react"

import { COMPANY_BASE } from "@/components/company/company-overview"
import { ReportSheet } from "@/components/company/company-sheets"
import { Card, CompanyMark, Dot, faRating } from "@/components/company/company-ui"
import { IosAlert } from "@/components/ios/ios-alert"
import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { ProgressRing } from "@/components/ios/progress-ring"
import { Spinner } from "@/components/ios/sheet"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import {
  APPLICATION_STEPS,
  JOB,
  JOB_BASE,
  JOB_REPORT_REASONS,
  SIMILAR_JOBS,
  type JobBenefit,
  type JobRequirement,
} from "./job-data"
import { ApplySheet, MatchSheet, NoResumeSheet, useMatch } from "./job-sheets"
import { useJobPreviewStore } from "./job-store"

export type JobMode = "default" | "expired" | "no-resume"

const JOBS_LIST = "/preview/jobs"
const SHARE_URL = `jobino.ir/j/${JOB.id}`
const HERO_BACKDROP = "h-[404px] from-[#c8d7ff] via-[#e6e4fb] via-45% lg:h-[440px]"

function useBack() {
  const router = useRouter()
  return () => {
    if (window.history.length > 1) router.back()
    else router.push(JOBS_LIST)
  }
}

async function shareJob() {
  const url = `https://${SHARE_URL}`
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title: JOB.title, text: `${JOB.title} · ${JOB.company.name}`, url })
      return
    }
    await navigator.clipboard?.writeText(url)
    showToast("لینک آگهی کپی شد", "success")
  } catch {
    /* the share sheet was closed */
  }
}

function openMap() {
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(JOB.address.mapQuery)}`, "_blank", "noopener")
}

/* ------------------------------------------------------------------ bits */

function Pill({
  tone,
  children,
  className,
}: {
  tone: "green" | "red" | "blue" | "gray"
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-[10px] px-2.5 py-[5px] text-[11px] leading-4 font-medium",
        tone === "green" && "bg-tint-green text-[#248a3d]",
        tone === "red" && "bg-tint-red text-[#d70015]",
        tone === "blue" && "bg-tint-blue text-[#0062cc]",
        tone === "gray" && "bg-ios-fill text-label-tertiary",
        className,
      )}
    >
      {children}
    </span>
  )
}

function Section({
  id,
  title,
  action,
  children,
}: {
  id?: string
  title: string
  action?: { label: string; href: string }
  children: React.ReactNode
}) {
  return (
    <section aria-label={title} className="flex scroll-mt-28 flex-col gap-3" id={id}>
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-[17px] leading-[26px] font-semibold text-label">{title}</h2>
        {action ? (
          <Link
            className="ios-press inline-flex h-9 items-center gap-0.5 rounded-full text-[13px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            href={action.href}
          >
            {action.label}
            <ChevronLeft aria-hidden="true" className="size-[15px]" strokeWidth={2.2} />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  )
}

function IconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-grouped text-label-secondary [&_svg]:size-[17px]",
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ hero */

function Hero({ mode, onMatch }: { mode: JobMode; onMatch: () => void }) {
  const { percent } = useMatch()
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <CompanyMark
          className="text-[23px] font-medium text-label-tertiary"
          name={JOB.company.name}
          radius={18}
          size={64}
          tone="white"
        />
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {mode === "expired" ? <Pill tone="gray">مهلت تموم شده</Pill> : null}
          {mode !== "expired" && JOB.urgent ? (
            <Pill tone="red">
              فوری
              <Zap aria-hidden="true" className="size-[11px] fill-current" strokeWidth={0} />
            </Pill>
          ) : null}
          <button
            aria-label={`${faDigits(percent)}٪ تطابق؛ دیدن جزئیات`}
            className="ios-press rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={onMatch}
            type="button"
          >
            <Pill tone="green">{faDigits(percent)}٪ تطابق</Pill>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-[24px] leading-[34px] font-semibold tracking-[-0.01em] text-label">{JOB.title}</h1>
        <Link
          className="ios-press flex w-fit items-center gap-[5px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          href={COMPANY_BASE}
        >
          <span className="text-[15px] leading-[23px] font-medium text-ios-blue">{JOB.company.name}</span>
          {JOB.company.verified ? (
            <img alt="تأییدشده" className="size-[15px]" height={15} src="/figma/home/verified.svg" width={15} />
          ) : null}
          <Dot />
          <span className="text-[13px] leading-5 font-medium text-label-secondary">★ {faRating(JOB.company.rating)}</span>
          <ChevronLeft aria-hidden="true" className="size-3.5 text-ios-blue" strokeWidth={2.4} />
        </Link>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] leading-[19px] font-normal text-label-tertiary">
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            {JOB.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            {JOB.posted}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            {faDigits(JOB.applicants)} متقاضی
          </span>
        </p>
      </div>

      <dl className="flex items-center rounded-[20px] border border-white/90 bg-white/72 px-1.5 py-3 backdrop-blur-md">
        {JOB.facts.map((fact, index) => (
          <div className="flex flex-1 items-center" key={fact.label}>
            {index > 0 ? <span aria-hidden="true" className="h-8 w-px bg-[rgb(60_60_67/0.12)]" /> : null}
            <div className="flex h-[62px] flex-1 flex-col items-center justify-center gap-0.5 text-center">
              <dt className="text-[11px] leading-[17px] font-normal text-label-quaternary">{fact.label}</dt>
              <dd className={cn("text-[16px] leading-6 font-semibold", fact.tone === "green" ? "text-[#248a3d]" : "text-label")}>
                {fact.value}
              </dd>
              <dd className="text-[11px] leading-[17px] font-normal text-label-tertiary">{fact.caption}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* ------------------------------------------------------------------ body */

function ApplicationStatusCard() {
  const appliedAt = useJobPreviewStore((state) => state.appliedAt)
  const seen = useJobPreviewStore((state) => state.seen)
  const current = seen ? 2 : 1 // index of the step in progress
  return (
    <Card className="flex flex-col gap-3.5 p-4" id="job-status">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] leading-[23px] font-semibold text-label">{seen ? "درخواستت دیده شد" : "درخواستت ارسال شد"}</p>
          <p className="text-[12px] leading-[19px] font-normal text-label-quaternary">
            {seen
              ? "امروز ۱۴:۲۰ کارفرما رزومه‌ت رو باز کرد"
              : `امروز ${appliedAt} فرستادی؛ معمولاً تا ${faDigits(JOB.company.responseDays)} روز جواب می‌دن`}
          </p>
        </div>
        <Pill tone="blue">{seen ? "در حال بررسی" : "منتظر دیده شدن"}</Pill>
      </div>
      <ol aria-label="مراحل درخواست" className="grid grid-cols-4 gap-1">
        {APPLICATION_STEPS.map((step, index) => {
          const done = index < current
          const active = index === current
          return (
            <li aria-current={active ? "step" : undefined} className="flex flex-col gap-3.5" key={step}>
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 rounded-[3px] transition-colors duration-500",
                  done ? "bg-ios-green" : active ? "bg-ios-blue" : "bg-ios-fill-strong",
                )}
              />
              <span
                className={cn(
                  "text-center text-[11px] leading-[17px]",
                  done
                    ? "font-medium text-label-secondary"
                    : active
                      ? "font-medium text-ios-blue"
                      : "font-normal text-label-quaternary",
                )}
              >
                {step}
              </span>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

function ExpiredBanner() {
  return (
    <div className="flex items-start gap-3 rounded-[20px] bg-[#fff8e5] px-4 py-3.5" role="status">
      <Clock aria-hidden="true" className="mt-px size-[22px] shrink-0 text-[#c27c0e]" strokeWidth={2} />
      <div>
        <p className="text-[15px] leading-[23px] font-semibold text-label">مهلت ارسال این آگهی تموم شده</p>
        <p className="mt-0.5 text-[13px] leading-[21px] font-normal text-label-secondary">
          {JOB.closedAgo} بسته شد. {faDigits(5)} آگهی خیلی شبیه همین الان بازن.
        </p>
      </div>
    </div>
  )
}

function MatchCard({ onDetails }: { onDetails: () => void }) {
  const { skills, has, total, percent, missing } = useMatch()
  const verdict = percent === 100 ? "همه‌ی مهارت‌هاش رو داری" : percent >= 75 ? "خیلی به این شغل می‌خوری" : "بیشتر شرایطش رو داری"
  return (
    <section aria-label="میزان تطابق با پروفایل تو" className="flex flex-col gap-3.5 rounded-[22px] bg-[#eef4ff] p-4">
      <div className="flex items-center gap-3.5">
        <ProgressRing color="var(--ios-green)" label={`${faDigits(percent)}٪ تطابق`} size={58} value={percent} />
        <div className="min-w-0">
          <p className="text-[15px] leading-[23px] font-semibold text-label">{verdict}</p>
          <p className="text-[12px] leading-[19px] font-normal text-label-tertiary">
            {faDigits(has)} از {faDigits(total)} مهارت موردنیاز رو داری
          </p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <li
            className={cn(
              "inline-flex items-center gap-1 rounded-2xl px-2.5 py-[5px] text-[12px] leading-[18px]",
              skill.has ? "bg-white font-medium text-[#248a3d]" : "bg-white/60 font-normal text-label-tertiary",
            )}
            key={skill.name}
          >
            {skill.has ? (
              <Check aria-hidden="true" className="size-[13px]" strokeWidth={2.6} />
            ) : (
              <Plus aria-hidden="true" className="size-[13px]" strokeWidth={2.2} />
            )}
            <span className="sr-only">{skill.has ? "داری:" : "نداری:"}</span>
            {skill.name}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-[12px] leading-[19px] font-normal text-label-tertiary">
          {missing.length ? `با افزودن ${missing[0].short ?? missing[0].name} به ۱۰۰٪ می‌رسی` : "پروفایلت کامل با این آگهی جوره"}
        </p>
        <button
          className="ios-press inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full text-[13px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          onClick={onDetails}
          type="button"
        >
          جزئیات تطابق
          <ChevronLeft aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
        </button>
      </div>
    </section>
  )
}

function Insights() {
  const items = [
    {
      title: "کارفرمای پاسخ‌گو",
      text: `معمولاً تا ${faDigits(JOB.company.responseDays)} روز جواب رزومه رو می‌ده`,
      icon: <MessageSquareReply strokeWidth={1.9} />,
      tile: "bg-tint-green text-[#248a3d]",
    },
    {
      title: "رقابت کم",
      text: `${faDigits(JOB.applicants)} متقاضی؛ کمتر از آگهی‌های مشابه`,
      icon: <ChartNoAxesColumn strokeWidth={1.9} />,
      tile: "bg-tint-blue text-ios-blue",
    },
  ]
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => (
        <Card className="flex flex-col gap-2 rounded-[20px] p-3.5" key={item.title}>
          <IconTile className={item.tile}>{item.icon}</IconTile>
          <p className="text-[14px] leading-[22px] font-semibold text-label">{item.title}</p>
          <p className="text-[12px] leading-[19px] font-normal text-label-tertiary">{item.text}</p>
        </Card>
      ))}
    </div>
  )
}

function AboutSection() {
  return (
    <Section title="درباره‌ی این شغل">
      <Card className="flex flex-col gap-3.5 p-4">
        <p className="text-[14px] leading-[26px] font-normal text-label-secondary">{JOB.description}</p>
        <div aria-hidden="true" className="h-px bg-separator" />
        <h3 className="text-[14px] leading-[22px] font-semibold text-label">کارهایی که انجام می‌دی</h3>
        <ul className="flex flex-col gap-2.5">
          {JOB.duties.map((duty) => (
            <li className="flex items-start gap-2.5 text-[14px] leading-6 font-normal text-label-secondary" key={duty}>
              <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-ios-blue" />
              {duty}
            </li>
          ))}
        </ul>
      </Card>
    </Section>
  )
}

const REQUIREMENT_ICON: Record<JobRequirement["key"], React.ReactNode> = {
  experience: <Clock strokeWidth={1.9} />,
  education: <GraduationCap strokeWidth={1.9} />,
  gender: <UserRound strokeWidth={1.9} />,
  military: <Shield strokeWidth={1.9} />,
}

function RequirementsSection() {
  return (
    <Section title="شرایط">
      <Card className="px-4 py-1">
        <ul className="divide-y divide-separator">
          {JOB.requirements.map((item) => (
            <li className="flex items-center gap-3 py-3" key={item.key}>
              <IconTile>{REQUIREMENT_ICON[item.key]}</IconTile>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[12px] leading-[19px] font-normal text-label-quaternary">{item.label}</span>
                <span className="text-[14px] leading-[22px] font-medium text-label">{item.value}</span>
              </span>
              {item.has ? (
                <span className="inline-flex shrink-0 items-center gap-[3px] rounded-[10px] bg-tint-green px-2 py-1 text-[11px] leading-4 font-medium text-[#248a3d]">
                  <Check aria-hidden="true" className="size-3" strokeWidth={2.6} />
                  داری
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </Section>
  )
}

function WhereSection() {
  return (
    <Section title="ساعت و محل کار">
      <Card className="flex flex-col gap-3.5 p-4">
        <div className="flex items-center gap-3">
          <IconTile>
            <CalendarDays strokeWidth={1.9} />
          </IconTile>
          <span className="flex min-w-0 flex-col">
            <span className="text-[14px] leading-[22px] font-medium text-label">{JOB.schedule.title}</span>
            <span className="text-[12px] leading-[19px] font-normal whitespace-pre text-label-quaternary">
              {JOB.schedule.detail}
            </span>
          </span>
        </div>
        <div aria-hidden="true" className="h-px bg-separator" />
        <button
          aria-label="دیدن محل کار روی نقشه"
          className="ios-press block overflow-hidden rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          onClick={openMap}
          type="button"
        >
          <img alt="" className="h-[132px] w-full object-cover" height={132} src="/figma/job/map-vanak.svg" width={318} />
        </button>
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 flex-col">
            <span className="text-[14px] leading-[22px] font-medium text-label">{JOB.address.title}</span>
            <span className="text-[12px] leading-[19px] font-normal text-label-quaternary">{JOB.address.detail}</span>
          </span>
          <IosButton className="h-9 gap-[5px] rounded-[18px] px-3.5 text-[13px]" onClick={openMap} size="xs" variant="gray">
            <Navigation aria-hidden="true" className="size-3.5!" strokeWidth={2} />
            مسیریابی
          </IosButton>
        </div>
        <p className="flex items-center gap-2 rounded-[14px] bg-tint-blue px-3 py-2.5 text-[13px] leading-5 font-medium text-[#0062cc]">
          <TrainFront aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.9} />
          {JOB.address.commute}
        </p>
      </Card>
    </Section>
  )
}

const BENEFIT_ICON: Record<JobBenefit["key"], React.ReactNode> = {
  commission: <Percent strokeWidth={1.9} />,
  insurance: <ShieldCheck strokeWidth={1.9} />,
  lunch: <Utensils strokeWidth={1.9} />,
  discount: <Tag strokeWidth={1.9} />,
  training: <BookOpen strokeWidth={1.9} />,
  bonus: <Gift strokeWidth={1.9} />,
}

function BenefitsSection() {
  return (
    <Section title="مزایا">
      <Card className="px-3 py-4">
        <ul className="grid grid-cols-3 gap-y-3.5">
          {JOB.benefits.map((benefit) => (
            <li className="flex h-[74px] flex-col items-center justify-center gap-2" key={benefit.key}>
              <span
                aria-hidden="true"
                className="inline-flex size-10 items-center justify-center rounded-[12px] bg-tint-blue text-ios-blue [&_svg]:size-5"
              >
                {BENEFIT_ICON[benefit.key]}
              </span>
              <span className="text-center text-[12px] leading-[19px] font-normal text-label-secondary">{benefit.label}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Section>
  )
}

function SalarySection() {
  const { min, max, marketMin, marketMax, median, abovePercent, note, basis } = JOB.salary
  const at = (value: number) => `${((value - marketMin) / (marketMax - marketMin)) * 100}%`
  return (
    <Section title="این حقوق کجای بازاره؟">
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-end justify-between gap-3">
          <span className="flex min-w-0 flex-col">
            <span className="text-[18px] leading-7 font-semibold text-label">
              {faDigits(min)} تا {faDigits(max)} میلیون تومان
            </span>
            <span className="text-[12px] leading-[19px] font-normal text-label-quaternary">{note}</span>
          </span>
          <Pill tone="green">{faDigits(abovePercent)}٪ بالاتر از میانه</Pill>
        </div>
        <div
          aria-label={`بازه‌ی این آگهی ${faDigits(min)} تا ${faDigits(max)} میلیون؛ میانه‌ی بازار ${faDigits(median)} میلیون`}
          className="relative h-11"
          role="img"
        >
          <span className="absolute inset-x-0 top-2.5 h-2 rounded-[4px] bg-[rgb(120_120_128/0.12)]" />
          <span
            className="absolute top-2.5 h-2 rounded-[4px] bg-ios-blue"
            style={{ insetInlineStart: at(min), width: `calc(${at(max)} - ${at(min)})` }}
          />
          <span
            className="absolute top-[5px] h-[18px] w-0.5 -translate-x-1/2 rounded-[1px] bg-label rtl:translate-x-1/2"
            style={{ insetInlineStart: at(median) }}
          />
          <span
            className="absolute top-[26px] -translate-x-1/2 text-[10px] leading-4 font-medium whitespace-nowrap text-label-secondary rtl:translate-x-1/2"
            style={{ insetInlineStart: at(median) }}
          >
            میانه‌ی بازار {faDigits(median)}م
          </span>
          <span className="absolute start-0 top-[26px] text-[10px] leading-4 font-normal text-label-quaternary">
            {faDigits(marketMin)}م
          </span>
          <span className="absolute end-0 top-[26px] text-[10px] leading-4 font-normal text-label-quaternary">
            {faDigits(marketMax)}م
          </span>
        </div>
        <p className="text-[12px] leading-[19px] font-normal text-label-quaternary">{basis}</p>
      </Card>
    </Section>
  )
}

function CompanySection() {
  const { company } = JOB
  return (
    <Section title="درباره‌ی شرکت">
      <Card className="flex flex-col gap-3.5 p-4">
        <div className="flex items-center gap-3">
          <CompanyMark className="text-[18px] font-medium" name={company.name} radius={15} size={52} />
          <div className="min-w-0">
            <p className="flex items-center gap-[5px] text-[16px] leading-[25px] font-semibold text-label">
              {company.name}
              {company.verified ? (
                <img alt="تأییدشده" className="size-[15px]" height={15} src="/figma/home/verified.svg" width={15} />
              ) : null}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] leading-[19px] font-normal text-label-quaternary">
              {company.industry}
              <Dot />
              {company.size}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] leading-[19px] font-normal text-label-secondary">
              ★ {faRating(company.rating)}
              <Dot />
              {faDigits(company.reviews)} نظر کارکنان
            </p>
          </div>
        </div>
        <p className="text-[14px] leading-6 font-normal text-label-secondary">{company.about}</p>
        <Link
          className="ios-press flex h-11 items-center justify-between rounded-[14px] bg-grouped px-3.5 text-[14px] font-medium text-label outline-none hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          href={COMPANY_BASE}
        >
          <span className="flex items-center gap-1.5">
            صفحه‌ی شرکت
            <Dot />
            {faDigits(company.otherJobs)} آگهی دیگه
          </span>
          <ChevronLeft aria-hidden="true" className="size-[15px] text-label-quaternary" strokeWidth={2.2} />
        </Link>
      </Card>
    </Section>
  )
}

function SimilarSection() {
  return (
    <Section action={{ label: "همه", href: JOBS_LIST }} id="job-similar" title="آگهی‌های مشابه">
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pt-0.5 pb-2 [scrollbar-width:none] lg:mx-0 lg:scroll-px-0 lg:px-0">
        {SIMILAR_JOBS.map((job) => (
          <Link
            className="ios-press flex w-[214px] shrink-0 snap-start flex-col gap-2.5 rounded-[20px] bg-white p-3.5 shadow-ios-card outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            href={JOBS_LIST}
            key={job.id}
          >
            <span className="flex items-center justify-between">
              <CompanyMark className="text-[14px] font-medium" name={job.company} radius={12} size={40} />
              <span className="rounded-[10px] bg-tint-green px-2 py-1 text-[11px] leading-4 font-medium text-[#248a3d]">
                {faDigits(job.match)}٪ تطابق
              </span>
            </span>
            <span className="truncate text-[15px] leading-[23px] font-semibold text-label">{job.title}</span>
            <span className="flex items-center gap-1.5 text-[12px] leading-[19px] font-normal text-label-quaternary">
              <span className="truncate">{job.company}</span>
              <Dot />
              {job.city}
            </span>
            <span className="text-[12px] leading-[19px] font-medium text-[#248a3d]">{job.salary}</span>
          </Link>
        ))}
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------- apply bar */

type ApplyPanelProps = {
  mode: JobMode
  onApply: () => void
  onWithdraw: () => void
  variant: "bar" | "card"
}

function ApplyPanel({ mode, onApply, onWithdraw, variant }: ApplyPanelProps) {
  const appliedAt = useJobPreviewStore((state) => state.appliedAt)
  const similarAlert = useJobPreviewStore((state) => state.similarAlert)
  const setSimilarAlert = useJobPreviewStore((state) => state.setSimilarAlert)

  let info: React.ReactNode
  let button: React.ReactNode

  if (mode === "expired") {
    info = (
      <>
        <span className="text-label-quaternary">دیگه درخواست جدید قبول نمی‌شه</span>
        <button
          aria-pressed={similarAlert}
          className="ios-press inline-flex items-center gap-1 rounded-md font-medium text-ios-blue outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          onClick={() => {
            const next = !similarAlert
            setSimilarAlert(next)
            showToast(
              next ? "آگهی مشابه بیاد خبرت می‌کنیم" : "دیگه برای آگهی‌های مشابه خبرت نمی‌کنیم",
              next ? "success" : "default",
              {
                action: { label: "برگردون", onClick: () => setSimilarAlert(!next) },
              },
            )
          }}
          type="button"
        >
          {similarAlert ? (
            <BellRing aria-hidden="true" className="size-3.5" strokeWidth={2} />
          ) : (
            <Bell aria-hidden="true" className="size-3.5" strokeWidth={2} />
          )}
          {similarAlert ? "خبرت می‌کنیم" : "آگهی مشابه اومد خبرم کن"}
        </button>
      </>
    )
    button = (
      <IosButton
        className="w-full"
        onClick={() => document.getElementById("job-similar")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        size="lg"
      >
        دیدن آگهی‌های مشابه
      </IosButton>
    )
  } else if (appliedAt) {
    info = (
      <>
        <span className="inline-flex items-center gap-1 font-medium text-[#248a3d]">
          <Check aria-hidden="true" className="size-[13px]" strokeWidth={2.6} />
          درخواست دادی
          <Dot />
          امروز {appliedAt}
        </span>
        <button
          className="ios-press rounded-md text-[#d70015] outline-none focus-visible:ring-2 focus-visible:ring-ios-red/40"
          onClick={onWithdraw}
          type="button"
        >
          پس گرفتن درخواست
        </button>
      </>
    )
    button = (
      <IosButton
        className="w-full text-[16px]"
        onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" })
          const card = document.getElementById("job-status")
          card?.animate(
            [
              { boxShadow: "0 0 0 0 rgb(0 122 255 / 0)" },
              { boxShadow: "0 0 0 4px rgb(0 122 255 / 0.25)" },
              { boxShadow: "0 0 0 0 rgb(0 122 255 / 0)" },
            ],
            { duration: 1200, delay: 300, easing: "ease-out" },
          )
        }}
        size="lg"
        variant="gray"
      >
        پیگیری درخواست
      </IosButton>
    )
  } else {
    info = (
      <>
        <span className="font-medium text-label-secondary">{faDigits(JOB.daysLeft)} روز تا پایان مهلت</span>
        <span className="text-label-quaternary">{faDigits(JOB.applicants)} نفر درخواست دادن</span>
      </>
    )
    button = (
      <IosButton className="w-full" onClick={onApply} size="lg">
        ارسال رزومه
      </IosButton>
    )
  }

  const content = (
    <>
      <div className="flex items-center justify-between gap-3 text-[12px] leading-[19px] font-normal">{info}</div>
      {button}
    </>
  )

  if (variant === "card") return <Card className="hidden flex-col gap-3 p-4 lg:flex">{content}</Card>

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t-[0.5px] border-[rgb(60_60_67/0.12)] bg-[rgb(249_249_251/0.88)] px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <div className="mx-auto flex max-w-[560px] flex-col gap-2">{content}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ page */

export function JobDetailPage({ mode = "default" }: { mode?: JobMode }) {
  const router = useRouter()
  const back = useBack()
  const saved = useJobPreviewStore((state) => state.saved)
  const setSaved = useJobPreviewStore((state) => state.setSaved)
  const appliedAt = useJobPreviewStore((state) => state.appliedAt)
  const seen = useJobPreviewStore((state) => state.seen)
  const apply = useJobPreviewStore((state) => state.apply)
  const withdraw = useJobPreviewStore((state) => state.withdraw)
  const uploadedResume = useJobPreviewStore((state) => state.uploadedResume)

  const [applyOpen, setApplyOpen] = useState(false)
  const [noResumeOpen, setNoResumeOpen] = useState(false)
  const [matchOpen, setMatchOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const canApply = mode !== "expired" && !appliedAt

  // Compact header once the title scrolls away (phones only).
  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setCollapsed(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-60px 0px 0px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const startApply = () => {
    if (mode === "no-resume" && !uploadedResume) {
      setSaved(true) // the sheet promises the job is kept for later
      setNoResumeOpen(true)
      return
    }
    setApplyOpen(true)
  }

  const toggleSaved = () => {
    const next = !saved
    setSaved(next)
    showToast(next ? "آگهی ذخیره شد" : "از ذخیره‌شده‌ها برداشته شد", next ? "success" : "default", {
      description: next ? "توی «ذخیره‌شده‌ها» پیداش می‌کنی" : undefined,
      action: { label: "برگردون", onClick: () => setSaved(!next) },
    })
  }

  const confirmWithdraw = () => {
    const previous = { time: appliedAt, seen }
    withdraw()
    showToast("درخواستت پس گرفته شد", "default", {
      description: "هر وقت خواستی می‌تونی دوباره بفرستی",
      action: { label: "برگردون", onClick: () => previous.time && apply(previous.time, previous.seen) },
    })
  }

  const saveButton = (glass: boolean) => (
    <button
      aria-label={saved ? "حذف از ذخیره‌شده‌ها" : "ذخیره‌ی آگهی"}
      aria-pressed={saved}
      className={cn(
        "ios-press inline-flex size-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-ios-blue/25",
        glass
          ? "ios-glass shadow-[0_6px_9px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.06)] hover:bg-white/80"
          : "bg-grouped hover:bg-[#ebebf0]",
        saved ? "text-ios-blue" : "text-label",
      )}
      onClick={toggleSaved}
      title={saved ? "ذخیره شده" : "ذخیره"}
      type="button"
    >
      <Bookmark
        aria-hidden="true"
        className={cn("size-5 transition-transform duration-300 ease-ios-spring", saved && "scale-110 fill-current")}
        strokeWidth={1.8}
      />
    </button>
  )

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-[150px] lg:pb-16">
      <ProfileBackdrop className={HERO_BACKDROP} />

      {/* Compact header (phones) */}
      <div
        aria-hidden={!collapsed}
        className={cn(
          "ios-material fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[opacity,translate] duration-300 ease-ios lg:hidden",
          collapsed ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
        inert={!collapsed}
      >
        <div className="mx-auto flex h-[60px] max-w-[560px] items-center gap-3 px-5">
          <GlassIconButton label="بازگشت" onClick={back}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[15px] leading-[22px] font-semibold text-label">{JOB.title}</p>
            <p className="truncate text-[11px] leading-4 font-normal text-label-quaternary">{JOB.company.name}</p>
          </div>
          <GlassIconButton label="اشتراک‌گذاری آگهی" onClick={() => void shareJob()}>
            <Share strokeWidth={1.8} />
          </GlassIconButton>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1080px] lg:px-8 lg:pt-8">
        <div className="ios-enter flex h-11 items-center justify-between">
          <GlassIconButton label="بازگشت" onClick={back}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          <div className="flex items-center gap-2.5">
            <GlassIconButton label="اشتراک‌گذاری آگهی" onClick={() => void shareJob()}>
              <Share strokeWidth={1.8} />
            </GlassIconButton>
            {saveButton(true)}
          </div>
        </div>

        <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <aside className="ios-stagger flex flex-col gap-4 lg:sticky lg:top-[104px]">
            <Hero mode={mode} onMatch={() => setMatchOpen(true)} />
            <div aria-hidden="true" className="-mt-4 h-0" ref={sentinelRef} />
            <ApplyPanel mode={mode} onApply={startApply} onWithdraw={() => setWithdrawOpen(true)} variant="card" />
          </aside>

          <div className="ios-stagger mt-7 flex flex-col gap-7 lg:mt-0">
            {mode === "expired" ? <ExpiredBanner /> : null}
            {appliedAt && mode !== "expired" ? <ApplicationStatusCard /> : null}
            <MatchCard onDetails={() => setMatchOpen(true)} />
            <Insights />
            <AboutSection />
            <RequirementsSection />
            <WhereSection />
            <BenefitsSection />
            <SalarySection />
            <CompanySection />
            <SimilarSection />

            <footer className="flex flex-col items-center gap-1.5 pt-1 pb-2 text-center">
              <button
                className="ios-press inline-flex h-9 items-center gap-[5px] rounded-full px-3 text-[13px] font-normal text-label-tertiary outline-none hover:text-label focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                onClick={() => setReportOpen(true)}
                type="button"
              >
                <Flag aria-hidden="true" className="size-3.5" strokeWidth={2} />
                این آگهی مشکل داره؟ گزارش بده
              </button>
              <p className="flex items-center gap-1.5 text-[11px] leading-[17px] font-normal text-label-faint">
                کد آگهی {faDigits(JOB.id)}
                <Dot />
                منتشرشده {JOB.publishedOn}
              </p>
            </footer>
          </div>
        </div>
      </div>

      <ApplyPanel mode={mode} onApply={startApply} onWithdraw={() => setWithdrawOpen(true)} variant="bar" />

      <ApplySheet onOpenChange={setApplyOpen} onSent={() => router.push(`${JOB_BASE}?view=sent`)} open={applyOpen} />
      <NoResumeSheet onOpenChange={setNoResumeOpen} onResumeReady={() => setApplyOpen(true)} open={noResumeOpen} />
      <MatchSheet onApply={canApply ? startApply : undefined} onOpenChange={setMatchOpen} open={matchOpen} />
      <ReportSheet
        note="گزارشت ناشناس می‌مونه و کارفرما نمی‌فهمه کی فرستاده"
        onOpenChange={setReportOpen}
        open={reportOpen}
        reasons={JOB_REPORT_REASONS}
      />
      <IosAlert
        cancelLabel="منصرف شدم"
        confirmLabel="پس بگیر"
        description="کارفرما دیگه رزومه‌ت رو برای این آگهی نمی‌بینه. بعداً هم می‌تونی دوباره بفرستی."
        destructive
        onConfirm={confirmWithdraw}
        onOpenChange={setWithdrawOpen}
        open={withdrawOpen}
        title="درخواستت پس گرفته بشه؟"
      />
    </div>
  )
}

/* ---------------------------------------------------------------- states */

export function JobSkeleton() {
  return (
    <div aria-busy="true" aria-label="در حال بارگذاری آگهی" className="relative isolate min-h-full flex-1 bg-grouped pb-[150px]">
      <ProfileBackdrop className={HERO_BACKDROP} />
      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1080px] lg:px-8 lg:pt-8">
        <div className="flex h-11 items-center justify-between">
          <div className="ios-skeleton size-11 rounded-full" />
          <div className="flex gap-2.5">
            <div className="ios-skeleton size-11 rounded-full" />
            <div className="ios-skeleton size-11 rounded-full" />
          </div>
        </div>
        <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-10">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="ios-skeleton size-16 rounded-[18px]" />
              <div className="ios-skeleton h-[26px] w-24 rounded-[10px]" />
            </div>
            <div className="ios-skeleton h-8 w-56 rounded-lg" />
            <div className="ios-skeleton h-5 w-40 rounded-md" />
            <div className="ios-skeleton h-4 w-64 rounded-md" />
            <div className="ios-skeleton h-[88px] rounded-[20px]" />
          </div>
          <div className="mt-7 flex flex-col gap-7 lg:mt-0">
            <div className="ios-skeleton h-[200px] rounded-[22px]" />
            <div className="grid grid-cols-2 gap-2">
              <div className="ios-skeleton h-[136px] rounded-[20px]" />
              <div className="ios-skeleton h-[136px] rounded-[20px]" />
            </div>
            <div className="ios-skeleton h-6 w-36 rounded-lg" />
            <div className="ios-skeleton h-[300px] rounded-[22px]" />
          </div>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-[0.5px] border-[rgb(60_60_67/0.12)] bg-[rgb(249_249_251/0.88)] px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-[560px] flex-col gap-2">
          <div className="ios-skeleton h-[19px] rounded-md" />
          <div className="ios-skeleton h-[52px] rounded-[26px]" />
        </div>
      </div>
    </div>
  )
}

export function JobLoadError({ onRetry }: { onRetry: () => void }) {
  const back = useBack()
  const [retrying, setRetrying] = useState(false)
  return (
    <div className="relative flex min-h-full flex-1 flex-col bg-grouped">
      <div className="mx-auto flex h-11 w-full max-w-[560px] items-center px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1080px] lg:px-8 lg:pt-8">
        <GlassIconButton label="بازگشت" onClick={back}>
          <ChevronRight strokeWidth={2} />
        </GlassIconButton>
      </div>
      <div className="flex flex-1 flex-col items-center px-8 pt-[170px] pb-20 text-center lg:justify-center lg:pt-0" role="alert">
        <span className="inline-flex size-20 items-center justify-center rounded-full bg-white text-label-quaternary">
          <WifiOff aria-hidden="true" className="size-9" strokeWidth={1.8} />
        </span>
        <h1 className="mt-5 text-[20px] leading-[31px] font-semibold text-label">جزئیات آگهی باز نشد</h1>
        <p className="mt-2 max-w-[300px] text-[14px] leading-6 font-normal text-label-tertiary">
          اتصال اینترنتت رو چک کن و دوباره امتحان کن.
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
    </div>
  )
}
