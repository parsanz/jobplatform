"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useState } from "react"
import Link from "next/link"
import {
  Banknote,
  BriefcaseBusiness,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  MapPin,
  Plus,
  Share,
  Sparkles,
  Users,
  Zap,
} from "lucide-react"

import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { ProgressRing } from "@/components/ios/progress-ring"
import { Spinner } from "@/components/ios/sheet"
import { CompanyBadge } from "@/components/seeker/home/job-cards"
import { faDigits, faRelativeTime } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { EXPERIENCE_LABELS, TYPE_LABELS, isRemote, salaryText } from "./filters"
import { SaveToggle, Tag } from "./job-result-card"
import type { DetailState, JobDetail, JobListing, SeekerContext } from "./types"

type ApplyState = "idle" | "sending" | "sent"

type JobDetailViewProps = {
  job: JobListing
  state: DetailState
  applied: boolean
  seeker: SeekerContext
  showSalary: boolean
  similar: JobListing[]
  onApply: (job: JobListing) => Promise<void>
  onSelect: (id: string) => void
  onCompanyJobs: (company: string) => void
  /** Mobile only: closes the full-screen detail */
  onBack?: () => void
}

async function shareJob(job: JobListing) {
  const url = `${window.location.origin}/jobs/${job.id}`
  try {
    if (navigator.share) {
      await navigator.share({
        title: job.title,
        text: `${job.title} · ${job.company}`,
        url,
      })
      return
    }
    await navigator.clipboard.writeText(url)
    showToast("لینک آگهی کپی شد", "success")
  } catch {
    /* the user closed the share sheet */
  }
}

function Fact({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-[18px] bg-white p-3.5 shadow-ios-card">
      <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-grouped text-label-secondary [&_svg]:size-[17px]">
        {icon}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[11px] font-normal text-label-quaternary">{label}</span>
        <span className="line-clamp-2 text-[14px] leading-5 font-medium text-label">{value}</span>
        {hint ? <span className="text-[11px] font-normal text-label-quaternary">{hint}</span> : null}
      </span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="px-1 text-[17px] font-semibold text-label">{title}</h2>
      <div className="rounded-[22px] bg-white p-4 shadow-ios-card">{children}</div>
    </section>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li className="flex items-start gap-2.5 text-[14px] leading-7 font-normal text-label-secondary" key={item}>
          <span aria-hidden="true" className="mt-[11px] size-1.5 shrink-0 rounded-full bg-ios-blue/70" />
          {item}
        </li>
      ))}
    </ul>
  )
}

function FitCard({ detail, seeker }: { detail: JobDetail; seeker: SeekerContext }) {
  if (!detail.skills.length) return null
  if (!seeker.signedIn) {
    return (
      <div className="flex items-center gap-3 rounded-[22px] bg-[#eef4ff] p-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-ios-blue shadow-ios-card">
          <Sparkles aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <p className="flex-1 text-[13px] leading-6 font-normal text-label-secondary">وارد شو تا ببینی چقدر به این شغل می‌خوری.</p>
        <IosButton asChild size="xs" variant="secondary">
          <Link href={seeker.loginHref}>ورود</Link>
        </IosButton>
      </div>
    )
  }

  const matched = detail.skills.filter((skill) => skill.matched)
  const missing = detail.skills.filter((skill) => !skill.matched)
  const percent = Math.round((matched.length / detail.skills.length) * 100)
  const verdict =
    percent >= 75 ? "خیلی به این شغل می‌خوری" : percent >= 40 ? "بیشتر شرایطش رو داری" : "چندتا مهارت تا این شغل فاصله داری"

  return (
    <section
      className="flex flex-col gap-4 rounded-[22px] bg-[#eef4ff] p-4"
      aria-label="میزان تطابق با پروفایل تو"
    >
      <div className="flex items-center gap-3.5">
        <ProgressRing label={`${faDigits(percent)}٪`} size={58} value={percent} />
        <div className="flex flex-col gap-0.5">
          <p className="text-[15px] font-semibold text-label">{verdict}</p>
          <p className="text-[12px] font-normal text-label-tertiary">
            {faDigits(matched.length)} از {faDigits(detail.skills.length)} مهارت موردنیاز رو داری
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {matched.map((skill) => (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-[#248a3d]"
            key={skill.name}
          >
            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
            {skill.name}
          </span>
        ))}
        {missing.map((skill) => (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-white/60 px-2.5 py-1 text-[12px] font-normal text-label-tertiary"
            key={skill.name}
          >
            <Plus aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
            {skill.name}
          </span>
        ))}
      </div>
      {missing.length ? (
        <Link
          className="inline-flex items-center gap-0.5 self-start text-[13px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:underline"
          href={seeker.profileHref}
        >
          مهارت‌هات رو به‌روز کن
          <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
        </Link>
      ) : null}
    </section>
  )
}

function ApplyBar({
  job,
  applied,
  seeker,
  onApply,
}: {
  job: JobListing
  applied: boolean
  seeker: SeekerContext
  onApply: (job: JobListing) => Promise<void>
}) {
  const [state, setState] = useState<ApplyState>("idle")
  const current: ApplyState = applied ? "sent" : state

  let button: React.ReactNode
  if (job.closed) {
    button = (
      <IosButton className="flex-1" disabled size="lg">
        این آگهی بسته شده
      </IosButton>
    )
  } else if (!seeker.signedIn) {
    button = (
      <IosButton asChild className="flex-1" size="lg">
        <Link href={seeker.loginHref}>ورود و ارسال درخواست</Link>
      </IosButton>
    )
  } else {
    button = (
      <IosButton
        aria-live="polite"
        className={cn(
          "flex-1 transition-[background-color,box-shadow] duration-500",
          current === "sent" && "bg-ios-green-deep shadow-none hover:bg-ios-green-deep",
        )}
        disabled={current !== "idle"}
        onClick={async () => {
          setState("sending")
          try {
            await onApply(job)
            setState("sent")
          } catch {
            setState("idle")
          }
        }}
        size="lg"
      >
        {current === "sending" ? <Spinner className="size-5" /> : null}
        {current === "sent" ? (
          <Check aria-hidden="true" className="animate-in zoom-in-50 duration-300" strokeWidth={2.6} />
        ) : null}
        {current === "sent" ? "درخواستت ارسال شد" : current === "sending" ? "در حال ارسال…" : "ارسال درخواست"}
      </IosButton>
    )
  }

  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-auto border-t border-black/[0.04] bg-white/80 px-5 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] backdrop-blur-xl backdrop-saturate-150 lg:-mx-6 lg:px-6">
      {seeker.signedIn && !job.closed && current === "idle" ? (
        <p className="mb-2 text-center text-[11px] font-normal text-label-quaternary">
          رزومه و پروفایلت برای کارفرما فرستاده می‌شه
        </p>
      ) : null}
      <div className="flex items-center gap-2.5">
        {button}
        <SaveToggle job={job} size="lg" />
      </div>
    </div>
  )
}

export function JobDetailView({
  job,
  state,
  applied,
  seeker,
  showSalary,
  similar,
  onApply,
  onSelect,
  onCompanyJobs,
  onBack,
}: JobDetailViewProps) {
  const [aboutOpen, setAboutOpen] = useState(false)
  const salary = salaryText(job.salary)
  const remote = isRemote(job)
  const detail = state.status === "ready" ? state.detail : null

  return (
    <article className="flex min-h-full flex-col gap-6 px-5 pt-4 lg:px-6 lg:pt-6" key={job.id}>
      {onBack ? (
        <div className="sticky top-0 z-20 -mx-5 -mt-4 flex items-center justify-between bg-grouped/80 px-5 pt-[max(12px,env(safe-area-inset-top))] pb-2 backdrop-blur-xl">
          <GlassIconButton label="بازگشت به آگهی‌ها" onClick={onBack}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          <GlassIconButton label="اشتراک‌گذاری آگهی" onClick={() => void shareJob(job)}>
            <Share strokeWidth={1.8} />
          </GlassIconButton>
        </div>
      ) : null}

      {/* header */}
      <header className="flex flex-col gap-4 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
        <div className="flex items-start justify-between gap-3">
          <CompanyBadge name={job.company} radius={18} size={60} />
          {!onBack ? (
            <GlassIconButton className="size-10" label="اشتراک‌گذاری آگهی" onClick={() => void shareJob(job)}>
              <Share strokeWidth={1.8} />
            </GlassIconButton>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[22px] leading-8 font-semibold tracking-tight text-label">{job.title}</h1>
          <button
            className="flex w-fit items-center gap-1 rounded-md text-[14px] font-normal text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={() => onCompanyJobs(job.company)}
            type="button"
          >
            {job.company}
            {job.verified ? <img alt="تأییدشده" className="size-4" src="/figma/home/verified.svg" /> : null}
          </button>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-normal text-label-quaternary">
            {job.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                {job.location}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
              {job.publishedAt ? faRelativeTime(job.publishedAt) : "به‌تازگی"}
            </span>
            {job.applicants !== undefined ? (
              <span className="inline-flex items-center gap-1">
                <Users aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                {job.applicants < 10 ? "کمتر از ۱۰ متقاضی" : `${faDigits(job.applicants)} متقاضی`}
              </span>
            ) : null}
          </p>
        </div>
        {job.urgent || remote || job.responsive ? (
          <div className="flex flex-wrap gap-1.5">
            {job.urgent ? (
              <Tag tone="red">
                <Zap aria-hidden="true" className="size-3 fill-current" strokeWidth={0} />
                استخدام فوری
              </Tag>
            ) : null}
            {remote ? <Tag tone="blue">امکان دورکاری</Tag> : null}
            {job.responsive ? <Tag tone="green">معمولاً تا ۳ روز جواب می‌ده</Tag> : null}
          </div>
        ) : null}
      </header>

      {job.closed ? (
        <div className="rounded-[18px] bg-tint-red px-4 py-3 text-[13px] font-normal text-[#d70015]" role="status">
          مهلت این آگهی تموم شده و دیگه درخواست جدید قبول نمی‌کنه. آگهی‌های مشابه پایین صفحه‌ان.
        </div>
      ) : null}

      {/* key facts — only what we actually know */}
      <div className="grid grid-cols-2 gap-2.5">
        {showSalary ? (
          <Fact
            hint={salary ? "ماهانه، به تومان" : "در مصاحبه مشخص می‌شه"}
            icon={<Banknote strokeWidth={1.8} />}
            label="حقوق"
            value={salary ?? "توافقی"}
          />
        ) : null}
        {job.employmentType ? (
          <Fact icon={<BriefcaseBusiness strokeWidth={1.8} />} label="نوع همکاری" value={TYPE_LABELS[job.employmentType]} />
        ) : null}
        {job.experience ? (
          <Fact icon={<GraduationCap strokeWidth={1.8} />} label="سابقه‌ی کار" value={EXPERIENCE_LABELS[job.experience]} />
        ) : null}
        {detail?.schedule ? <Fact icon={<Clock strokeWidth={1.8} />} label="ساعت کاری" value={detail.schedule} /> : null}
      </div>

      {state.status === "loading" ? (
        <div aria-busy="true" aria-label="در حال بارگذاری جزئیات" className="flex flex-col gap-3">
          <span className="ios-skeleton h-24 rounded-[22px]" />
          <span className="ios-skeleton h-5 w-1/3 rounded-md" />
          <span className="ios-skeleton h-40 rounded-[22px]" />
        </div>
      ) : null}

      {state.status === "error" ? (
        <div className="flex flex-col items-center gap-3 rounded-[22px] bg-white px-6 py-8 text-center shadow-ios-card">
          <p className="text-[15px] font-medium text-label">جزئیات آگهی باز نشد</p>
          <p className="text-[13px] font-normal text-label-tertiary">اتصال اینترنتت رو چک کن و دوباره امتحان کن.</p>
          <IosButton onClick={state.retry} size="sm" variant="tinted">
            تلاش دوباره
          </IosButton>
        </div>
      ) : null}

      {detail ? (
        <div className="flex flex-col gap-6 animate-in fade-in-0 duration-500">
          <FitCard detail={detail} seeker={seeker} />

          <Section title="درباره‌ی این شغل">
            <p className="text-[14px] leading-7 font-normal whitespace-pre-line text-label-secondary">{detail.description}</p>
          </Section>

          {detail.responsibilities?.length ? (
            <Section title="کارهایی که انجام می‌دی">
              <Bullets items={detail.responsibilities} />
            </Section>
          ) : null}

          {detail.requirements?.length ? (
            <Section title="چه کسی رو می‌خوان">
              <Bullets items={detail.requirements} />
            </Section>
          ) : null}

          {detail.benefits?.length ? (
            <Section title="مزایا">
              <div className="flex flex-wrap gap-2">
                {detail.benefits.map((benefit) => (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full bg-tint-green px-3 py-1.5 text-[12px] font-medium text-[#248a3d]"
                    key={benefit}
                  >
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
                    {benefit}
                  </span>
                ))}
              </div>
            </Section>
          ) : null}

          <Section title="درباره‌ی شرکت">
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center gap-3">
                <CompanyBadge name={detail.company.name} radius={14} size={48} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="flex items-center gap-1 text-[15px] font-semibold text-label">
                    {detail.company.name}
                    {detail.company.verified ? <img alt="تأییدشده" className="size-4" src="/figma/home/verified.svg" /> : null}
                  </p>
                  <p className="truncate text-[12px] font-normal text-label-quaternary">
                    {[detail.company.industry, detail.company.size, detail.company.city].filter(Boolean).join(" · ") ||
                      "اطلاعات شرکت"}
                  </p>
                </div>
              </div>
              {detail.company.about ? (
                <div>
                  <p className={cn("text-[13px] leading-6 font-normal text-label-tertiary", !aboutOpen && "line-clamp-3")}>
                    {detail.company.about}
                  </p>
                  {detail.company.about.length > 140 ? (
                    <button
                      className="mt-1 text-[13px] font-medium text-ios-blue outline-none hover:opacity-70"
                      onClick={() => setAboutOpen((open) => !open)}
                      type="button"
                    >
                      {aboutOpen ? "کمتر" : "بیشتر"}
                    </button>
                  ) : null}
                </div>
              ) : null}
              <button
                className="ios-press flex h-11 items-center justify-between rounded-[14px] bg-grouped px-3.5 text-[14px] font-medium text-label outline-none hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                onClick={() => onCompanyJobs(detail.company.name)}
                type="button"
              >
                {detail.company.openJobs ? `${faDigits(detail.company.openJobs)} آگهی فعال این شرکت` : "آگهی‌های دیگه‌ی این شرکت"}
                <ChevronLeft aria-hidden="true" className="size-4 text-label-quaternary" strokeWidth={2.2} />
              </button>
            </div>
          </Section>
        </div>
      ) : null}

      {similar.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="px-1 text-[17px] font-semibold text-label">آگهی‌های مشابه</h2>
          <div className="flex flex-col rounded-[22px] bg-white px-4 shadow-ios-card">
            {similar.map((item, index) => (
              <button
                className={cn(
                  "relative flex items-center gap-3 py-3 text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]",
                  index > 0 && "border-t border-separator",
                )}
                key={item.id}
                onClick={() => onSelect(item.id)}
                type="button"
              >
                <CompanyBadge name={item.company} radius={12} size={40} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-medium text-label">{item.title}</span>
                  <span className="truncate text-[12px] font-normal text-label-quaternary">
                    {item.company} · {item.location}
                  </span>
                </span>
                {showSalary && item.salary ? (
                  <span className="shrink-0 text-[12px] font-medium text-[#248a3d]">{salaryText(item.salary)}</span>
                ) : null}
                <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <button
        className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-md text-[12px] font-normal text-label-quaternary outline-none hover:text-label-tertiary focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        onClick={() =>
          showToast("گزارشت ثبت شد", "success", {
            description: "تیم ما این آگهی رو بررسی می‌کنه. ممنون که کمک کردی.",
          })
        }
        type="button"
      >
        <Flag aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        گزارش مشکل در این آگهی
      </button>

      <ApplyBar applied={applied} job={job} key={job.id} onApply={onApply} seeker={seeker} />
    </article>
  )
}
