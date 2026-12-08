"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, ChevronLeft, Sparkles, X } from "lucide-react"

import { Card } from "@/components/company/company-ui"
import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"

import { JOB, JOB_BASE } from "./job-data"
import { useJobPreviewStore } from "./job-store"

const JOBS_LIST = "/preview/jobs"

type StepState = "done" | "current" | "next"

function TimelineStep({ title, detail, state, last }: { title: string; detail: string; state: StepState; last?: boolean }) {
  return (
    <li aria-current={state === "current" ? "step" : undefined} className="flex items-start gap-3">
      <span aria-hidden="true" className={cn("flex w-[22px] shrink-0 flex-col items-center", last ? "h-6" : "h-[52px]")}>
        {state === "done" ? (
          <span className="inline-flex size-[22px] items-center justify-center rounded-full bg-ios-green text-white">
            <Check className="size-3" strokeWidth={3} />
          </span>
        ) : state === "current" ? (
          <span className="inline-flex size-[22px] items-center justify-center rounded-full border-2 border-ios-blue bg-white">
            <span className="size-2 rounded-full bg-ios-blue" />
          </span>
        ) : (
          <span className="size-[22px] rounded-full bg-grouped" />
        )}
        {last ? null : <span className={cn("h-[30px] w-0.5", state === "done" ? "bg-ios-green" : "bg-[#eeeef0]")} />}
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            "text-[14px] leading-[22px]",
            state === "next" ? "font-normal text-label-tertiary" : "font-medium text-label",
          )}
        >
          {title}
        </span>
        <span className="text-[12px] leading-[18px] font-normal text-label-quaternary">{detail}</span>
      </span>
    </li>
  )
}

/** Full-screen confirmation after the resume was sent. */
export function JobSentView() {
  const router = useRouter()
  const appliedAt = useJobPreviewStore((state) => state.appliedAt) ?? "۱۰:۴۲"

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-gradient-to-b from-[#dff4e5] via-grouped via-40% to-grouped">
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col px-5 pt-[max(12px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))] lg:pt-8">
        <div className="flex h-11 items-center justify-end">
          <GlassIconButton label="بستن" onClick={() => router.replace(JOB_BASE)}>
            <X strokeWidth={2.2} />
          </GlassIconButton>
        </div>

        <div className="flex flex-col items-center px-1 pt-[30px] text-center" role="status">
          <span className="inline-flex size-24 items-center justify-center rounded-full bg-ios-green text-white animate-in zoom-in-50 fade-in-0 duration-500 ease-ios-spring">
            <Check aria-hidden="true" className="size-12" strokeWidth={2.6} />
          </span>
          <h1 className="mt-[18px] text-[22px] leading-8 font-semibold text-label">رزومه‌ت رسید به {JOB.company.name}</h1>
          <p className="mt-2.5 max-w-[320px] text-[14px] leading-6 font-normal text-label-tertiary">
            معمولاً تا {faDigits(JOB.company.responseDays)} روز جواب می‌دن. هر قدمی که برداشتن، همین‌جا و با اعلان خبرت می‌کنیم.
          </p>
        </div>

        <div className="ios-stagger flex flex-col gap-3 pt-6">
          <Card className="p-4">
            <ol aria-label="قدم‌های بعدی" className="flex flex-col">
              <TimelineStep detail={`امروز، ${appliedAt}`} state="done" title="ارسال شد" />
              <TimelineStep detail="معمولاً امروز یا فردا" state="current" title="کارفرما رزومه‌ت رو می‌بینه" />
              <TimelineStep detail={`تا ${faDigits(JOB.company.responseDays)} روز`} state="next" title="بررسی و تماس" />
              <TimelineStep detail="در صورت تأیید" last state="next" title="مصاحبه" />
            </ol>
          </Card>
          <Link
            className="ios-press flex items-center gap-2 rounded-[18px] bg-tint-blue px-3.5 py-3 text-[13px] leading-5 font-medium text-[#0062cc] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            href={JOBS_LIST}
          >
            <Sparkles aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">{faDigits(3)} آگهی مشابه با تطابق بالا پیدا کردیم</span>
            <ChevronLeft aria-hidden="true" className="size-[15px] shrink-0" strokeWidth={2.2} />
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-1.5 pt-10">
          <IosButton className="w-full" onClick={() => router.replace(JOB_BASE)} size="lg">
            پیگیری درخواست
          </IosButton>
          <IosButton asChild className="h-12 w-full text-[15px]" variant="plain">
            <Link href={JOBS_LIST}>برگشت به آگهی‌ها</Link>
          </IosButton>
        </div>
      </div>
    </div>
  )
}
