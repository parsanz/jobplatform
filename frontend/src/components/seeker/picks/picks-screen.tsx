"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, SlidersHorizontal } from "lucide-react"

import { chipClasses } from "@/components/ios/chip"
import { IosButton } from "@/components/ios/ios-button"
import { Sheet } from "@/components/ios/sheet"
import { PICKS_BASE, APPLICATIONS_BASE } from "@/components/seeker/applications/applications-data"
import {
  ActionBar,
  BarInfo,
  Card,
  DetailFrame,
  Eyebrow,
  Hairline,
  LetterBadge,
  Reason,
  Tag,
  TextLink,
} from "@/components/seeker/applications/applications-ui"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { DISMISS_REASONS, PICKS, type Pick } from "./picks-data"
import { usePicksStore } from "./picks-store"

function PicksIntro() {
  return (
    <header className="ios-stagger mt-4">
      <h1 className="text-[34px] leading-[44px] font-bold text-label">پیشنهاد هوشمند</h1>
      <p className="mt-1 text-[14px] leading-6 font-normal text-label-tertiary">
        هر روز صبح آگهی‌های تازه رو با رزومه‌ت مقایسه می‌کنیم و فقط اونایی که واقعاً جورن رو نشونت می‌دیم.
      </p>
    </header>
  )
}

function SummaryCard({ found }: { found: number }) {
  return (
    <Card className="p-4">
      <Eyebrow>امروز ۲۱ آذر • ساعت ۰۹:۰۰</Eyebrow>
      <p className="mt-1 text-[17px] leading-[28px] font-semibold text-label">
        از دیروز ۱۸۶ آگهی تازه منتشر شد؛ {faDigits(found)} تاش با رزومه‌ت جوره.
      </p>
      <Hairline className="my-3" />
      <p className="text-[12px] leading-[18px] text-label-tertiary">
        بر اساس رزومه‌ی <span dir="ltr">Sepehr-Saeidi-CV</span> و این معیارها
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {["فروش حضوری", "تهران، کرج", "۲۰+ میلیون"].map((chip) => (
          <span className="rounded-full bg-grouped px-3 py-1.5 text-[12px] font-medium text-label-secondary" key={chip}>
            {chip}
          </span>
        ))}
        <TextLink className="ms-1" href={`${PICKS_BASE}?view=settings`}>
          تغییر
        </TextLink>
      </div>
    </Card>
  )
}

function PickCard({ pick, onDismiss }: { pick: Pick; onDismiss: () => void }) {
  const selected = usePicksStore((state) => state.selected.includes(pick.id))
  const toggle = usePicksStore((state) => state.toggle)
  const answered = usePicksStore((state) => state.startAnswer !== null)
  const ready = !pick.needsAnswer || answered

  return (
    <Card
      className={cn(
        "p-4 transition-shadow duration-300 ease-ios",
        selected && "shadow-[0_0_0_2px_rgb(0_122_255/0.55),0_8px_24px_rgb(0_122_255/0.08)]",
      )}
    >
      <Link
        className="ios-press -m-2 flex items-start gap-3 rounded-[16px] p-2 outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        href="/preview/job"
      >
        <LetterBadge brand={pick.brand} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-[26px] font-semibold text-label">{pick.title}</p>
          <p className="text-[13px] leading-5 text-label-tertiary">
            {pick.brand.name} • {pick.place}
          </p>
        </div>
      </Link>
      <div className="mt-3 flex items-center gap-2">
        <Tag tone="green">{faDigits(pick.match)}٪ تطابق</Tag>
        <span className="text-[14px] font-semibold text-label">{pick.salary}</span>
        <span className="ms-auto text-[12px] text-label-quaternary">{pick.time}</span>
      </div>

      <div className="mt-3 rounded-[16px] bg-[#eef4ff] p-3.5">
        <Eyebrow>چرا برای تو</Eyebrow>
        <ul className="mt-2 flex flex-col gap-2.5">
          {pick.reasons.map((reason) => (
            <Reason key={reason.text} kind={reason.kind}>
              {reason.text}
            </Reason>
          ))}
        </ul>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[12px] leading-[18px]">
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full transition-colors duration-300", ready ? "bg-ios-green" : "bg-[#ff9500]")}
        />
        <span className={ready ? "text-label-tertiary" : "font-medium text-[#c93400]"}>
          {ready
            ? pick.questions
              ? `رزومه، پیام و جواب ${faDigits(pick.questions)} سؤال آماده‌ست`
              : "رزومه و پیام آماده‌ست"
            : "یه سؤال کارفرما جواب تو رو می‌خواد"}
        </span>
      </p>
      <Hairline className="my-3" />
      <div className="flex items-center justify-between">
        <button
          aria-pressed={selected}
          className={cn(
            "ios-press inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold outline-none",
            "transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-4 focus-visible:ring-ios-blue/25",
            selected ? "bg-tint-blue text-ios-blue" : "bg-grouped text-ios-blue [@media(hover:hover)]:hover:bg-[#e9e9ef]",
          )}
          onClick={() => toggle(pick.id)}
          type="button"
        >
          <span
            aria-hidden="true"
            className={cn(
              "grid transition-[grid-template-columns,opacity] duration-300 ease-ios",
              selected ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
            )}
          >
            <span className="overflow-hidden">
              <Check className="size-4" strokeWidth={2.6} />
            </span>
          </span>
          {selected ? "انتخاب شد" : "انتخاب برای درخواست"}
        </button>
        <TextLink onClick={onDismiss} tone="gray">
          مناسب نیست
        </TextLink>
      </div>
    </Card>
  )
}

function DismissSheet({ pick, onOpenChange }: { pick: Pick | null; onOpenChange: (open: boolean) => void }) {
  const dismiss = usePicksStore((state) => state.dismiss)
  const undismiss = usePicksStore((state) => state.undismiss)
  const [reasons, setReasons] = useState<string[]>([])

  useEffect(() => {
    if (pick) setReasons([])
  }, [pick])

  const remove = (withReason: boolean) => {
    if (!pick) return
    const id = pick.id
    onOpenChange(false)
    window.setTimeout(() => {
      dismiss(id)
      showToast("از پیشنهادها حذف شد", "default", {
        description: withReason && reasons.length ? "از این به بعد کمتر از این‌جور آگهی‌ها می‌بینی" : undefined,
        action: { label: "برگردون", onClick: () => undismiss(id) },
      })
    }, 280)
  }

  return (
    <Sheet
      footer={
        <div className="flex flex-col items-center gap-1">
          <IosButton className="w-full" disabled={reasons.length === 0} onClick={() => remove(true)} size="lg">
            حذف از پیشنهادها
          </IosButton>
          <TextLink onClick={() => remove(false)} tone="gray">
            بدون دلیل حذف کن
          </TextLink>
        </div>
      }
      onOpenChange={onOpenChange}
      open={pick !== null}
      subtitle={pick ? `${pick.title} • ${pick.brand.name}` : undefined}
      title="چرا به کارت نمیاد؟"
    >
      <p className="px-1 text-[13px] leading-[22px] text-label-tertiary">
        هر چندتا که درسته رو بزن؛ پیشنهادهای فردا رو بر همین اساس دقیق‌تر می‌کنیم.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {DISMISS_REASONS.map((reason) => {
          const on = reasons.includes(reason)
          return (
            <button
              aria-pressed={on}
              className={chipClasses(on)}
              key={reason}
              onClick={() => setReasons((current) => (on ? current.filter((item) => item !== reason) : [...current, reason]))}
              type="button"
            >
              {reason}
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

export function PicksScreen() {
  const router = useRouter()
  const selected = usePicksStore((state) => state.selected)
  const dismissed = usePicksStore((state) => state.dismissed)
  const sent = usePicksStore((state) => state.sent)
  const selectAll = usePicksStore((state) => state.selectAll)
  const clear = usePicksStore((state) => state.clear)
  const [dismissing, setDismissing] = useState<Pick | null>(null)

  const hidden = (id: string) => dismissed.includes(id) || sent.includes(id)
  const visible = PICKS.filter((pick) => !hidden(pick.id))
  const allSelected = visible.length > 0 && visible.every((pick) => selected.includes(pick.id))
  const count = selected.length

  if (visible.length === 0) return <PicksEmpty cleared={PICKS.length > 0} />

  return (
    <DetailFrame
      bar={
        <ActionBar shown={count > 0}>
          <BarInfo>
            <span className="font-medium text-label">{faDigits(Math.max(count, 1))} آگهی انتخاب شد</span>
            <button className="ios-press rounded-md text-label-tertiary outline-none" onClick={clear} type="button">
              پاک کردن انتخاب‌ها
            </button>
          </BarInfo>
          <IosButton className="w-full" onClick={() => router.push(`${PICKS_BASE}?view=review`)} size="lg">
            بررسی و ارسال {faDigits(Math.max(count, 1))} درخواست
          </IosButton>
        </ActionBar>
      }
      fallback={APPLICATIONS_BASE}
      moreIcon={<SlidersHorizontal strokeWidth={1.8} />}
      moreLabel="تنظیمات پیشنهادها"
      onMore={() => router.push(`${PICKS_BASE}?view=settings`)}
      sentinelTop={120}
      subtitle={`${faDigits(visible.length)} آگهی تازه`}
      title="پیشنهاد هوشمند"
    >
      <PicksIntro />
      <div className="ios-stagger mt-5 flex flex-col gap-4">
        <SummaryCard found={visible.length} />
        <div className="mt-2 flex items-center justify-between px-1">
          <h2 className="text-[20px] leading-[30px] font-semibold text-label">{faDigits(visible.length)} آگهی تازه</h2>
          <TextLink onClick={() => (allSelected ? clear() : selectAll(visible.map((pick) => pick.id)))}>
            {allSelected ? "لغو انتخاب همه" : "انتخاب همه"}
          </TextLink>
        </div>
        <div className="flex flex-col">
          {PICKS.map((pick) => (
            <div aria-hidden={hidden(pick.id)} className="ios-collapse" data-collapsed={hidden(pick.id)} inert={hidden(pick.id)} key={pick.id}>
              <div className="pb-4">
                <PickCard onDismiss={() => setDismissing(pick)} pick={pick} />
              </div>
            </div>
          ))}
        </div>
        <p className="pb-2 text-center text-[12px] leading-[18px] text-label-quaternary">
          فردا ساعت ۹ دوباره آگهی‌های تازه رو بررسی می‌کنیم
        </p>
      </div>
      <DismissSheet onOpenChange={(open) => !open && setDismissing(null)} pick={dismissing} />
    </DetailFrame>
  )
}

/* ------------------------------------------------------------------ states */

export function PicksEmpty({ cleared = false }: { cleared?: boolean }) {
  const router = useRouter()
  return (
    <DetailFrame
      fallback={APPLICATIONS_BASE}
      moreIcon={<SlidersHorizontal strokeWidth={1.8} />}
      moreLabel="تنظیمات پیشنهادها"
      onMore={() => router.push(`${PICKS_BASE}?view=settings`)}
      sentinelTop={120}
      subtitle="امروز"
      title="پیشنهاد هوشمند"
    >
      <PicksIntro />
      <div className="ios-stagger mt-10 flex flex-col items-center text-center">
        <span className="inline-flex size-20 items-center justify-center rounded-full bg-white text-ios-blue shadow-ios-card">
          <Check aria-hidden="true" className="size-9" strokeWidth={1.8} />
        </span>
        <h2 className="mt-5 text-[22px] leading-[34px] font-semibold text-label">
          {cleared ? "همه‌ی پیشنهادهای امروز رو دیدی" : "امروز آگهی جوری پیدا نکردیم"}
        </h2>
        <p className="mt-2 max-w-[310px] text-[14px] leading-6 text-label-tertiary">
          از دیروز ۱۸۶ آگهی تازه رو بررسی کردیم. فردا ساعت ۹ دوباره نگاه می‌کنیم و اگه چیزی جور بود خبرت می‌کنیم.
        </p>
        <div className="mt-6 w-full rounded-[22px] bg-[#eef4ff] p-4 text-start">
          <Eyebrow>یه پیشنهاد</Eyebrow>
          <p className="mt-1 text-[14px] leading-6 text-label">
            اگه حداقل حقوق رو به ۱۸ میلیون برسونی، امروز ۳ آگهی دیگه هم با رزومه‌ت جور می‌شد.
          </p>
        </div>
        <IosButton className="mt-6" onClick={() => router.push(`${PICKS_BASE}?view=settings`)} size="md" variant="gray">
          تغییر معیارها
        </IosButton>
      </div>
    </DetailFrame>
  )
}

export function PicksLoading() {
  const [checked, setChecked] = useState(112)
  useEffect(() => {
    const id = window.setInterval(() => setChecked((value) => (value >= 186 ? 112 : value + 2)), 90)
    return () => window.clearInterval(id)
  }, [])
  return (
    <DetailFrame fallback={APPLICATIONS_BASE} sentinelTop={120} subtitle="در حال بررسی" title="پیشنهاد هوشمند">
      <PicksIntro />
      <div aria-busy="true" aria-live="polite" className="mt-5 flex flex-col gap-4">
        <Card className="p-4">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-label">
            <span aria-hidden="true" className="ios-pulse size-2 rounded-full bg-ios-blue" />
            داریم آگهی‌های تازه رو با رزومه‌ت مقایسه می‌کنیم
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e5e5ea]">
            <span
              className="block h-full origin-right rounded-full bg-ios-blue transition-transform duration-150 ease-linear"
              style={{ transform: `scaleX(${checked / 186})` }}
            />
          </div>
          <p className="mt-2 text-[12px] tabular-nums text-label-tertiary">{faDigits(checked)} از ۱۸۶ آگهی</p>
        </Card>
        {[0, 1].map((item) => (
          <div className="rounded-[22px] bg-white p-4" key={item}>
            <div className="flex gap-3">
              <div className="ios-skeleton size-11 rounded-xl" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="ios-skeleton h-5 w-44 rounded-md" />
                <div className="ios-skeleton h-4 w-28 rounded-md" />
              </div>
            </div>
            <div className="ios-skeleton mt-4 h-[92px] rounded-[16px]" />
            <div className="ios-skeleton mt-4 h-10 w-40 rounded-full" />
          </div>
        ))}
      </div>
    </DetailFrame>
  )
}
