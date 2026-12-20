"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma */

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"

import { CompanyMark } from "@/components/company/company-ui"
import { IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { SeekerTabBar } from "@/components/layout/seeker-tab-bar"
import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { NEARBY_JOBS, RING_METERS, TOP_ROLES, offsetBy, type Commute, type JobType, type LngLat, type NearbyJob } from "./start-data"
import { TEHRAN, type Region } from "./start-regions"
import { placeName } from "./start-world"
import { flatCamera, scatter } from "./start-scene"
import { TehranMap, type Camera, type MapAnchor } from "./tehran-map"

const A = "/figma/start"
const GLASS = "ios-press bg-white/75 backdrop-blur-[7px] shadow-[0_6px_16px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.05)]"
const CARD_SHADOW = "shadow-[0_8px_24px_rgb(0_0_0/0.04),0_1px_3px_rgb(0_0_0/0.04)]"
const LEAVE_MS = 340

type Props = {
  region: Region
  kind: "jobs" | "talent"
  commute: Commute
  /** The place's name (a neighbourhood, or wherever the user panned to). */
  area: string
  /** Where the results are centred. */
  origin: LngLat
  /** Openings (or people) at that place, matching the number on the map screen. */
  count: number
  onBack: () => void
  onSearch: (event: React.MouseEvent<HTMLElement>) => void
}

/** The flat map the camera lands on: jobs near the seeker, or people near the employer's business. */
export function StartResults({ region, kind, commute, area, origin, count, onBack, onSearch }: Props) {
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const back = () => {
    setLeaving(true)
    timer.current = window.setTimeout(onBack, LEAVE_MS)
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-30 overflow-hidden bg-grouped transition-opacity ease-ios",
        leaving ? "opacity-0 duration-300" : "animate-in fade-in duration-500"
      )}
    >
      {kind === "jobs" ? (
        <JobsResults region={region} area={area} center={origin} commute={commute} count={count} leaving={leaving} onBack={back} />
      ) : (
        <TalentResults
          region={region}
          center={origin}
          commute={commute}
          count={count}
          leaving={leaving}
          onBack={back}
          onSearch={onSearch}
        />
      )}
    </div>
  )
}

/* ---------------- Seeker: jobs around me ---------------- */

const TYPE_OPTIONS: { value: "all" | JobType; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "full", label: "تمام‌وقت" },
  { value: "part", label: "پاره‌وقت" },
  { value: "remote", label: "دورکاری" },
]

const MODE_LABEL = { walk: "پیاده", metro: "با مترو", bus: "با اتوبوس" } as const

function JobsResults({
  region,
  area,
  center,
  commute,
  count,
  leaving,
  onBack,
}: {
  area: string
  region: Region
  center: LngLat
  commute: Commute
  count: number
  leaving: boolean
  onBack: () => void
}) {
  const [type, setType] = useState<"all" | JobType>("all")
  const [sort, setSort] = useState<"near" | "pay">("near")
  const [selected, setSelected] = useState("n1")
  const [expanded, setExpanded] = useState(false)
  const [recenter, setRecenter] = useState(0)
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({})

  const jobs = useMemo(() => {
    const list = NEARBY_JOBS.filter((job) => (type === "all" || job.type === type) && job.minutes <= commute)
    const pay = (job: NearbyJob) => Number(job.salary.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).split(" ")[0])
    const reach = (job: NearbyJob) => (job.type === "remote" ? 999 : job.minutes)
    return [...list].sort((a, b) => (sort === "near" ? reach(a) - reach(b) : pay(b) - pay(a)))
  }, [type, sort, commute])

  const camera: Camera = { ...flatCamera(center, commute), padding: { top: 0, bottom: 60, left: 0, right: 0 } }

  const anchors: MapAnchor[] = [
    {
      id: "you",
      at: center,
      z: 2,
      children: (
        <div className="absolute -left-6 -top-6 size-12" key={recenter}>
          <img alt="" className="city-radar absolute inset-0 size-full max-w-none" src={`${A}/pulse-flat.svg`} />
          <img alt="" className="absolute inset-0 size-full max-w-none" src={`${A}/pulse-flat.svg`} />
          <img alt="" className="absolute left-[-12px] top-[-4px] size-[72px] max-w-none" src={`${A}/you-ring-flat.svg`} />
          <img
            alt=""
            className="absolute left-4 top-4 size-4 max-w-none animate-in zoom-in-0 fill-mode-both delay-200 duration-500 ease-ios-spring"
            src={`${A}/you-dot-flat.svg`}
          />
        </div>
      ),
    },
    {
      id: "minutes",
      at: offsetBy(center, 0, -RING_METERS[commute]),
      z: 3,
      children: (
        <span className="block w-max -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[10px] bg-ios-blue px-2 py-0.5 text-[11px] leading-[1.5] font-semibold text-white animate-in fade-in fill-mode-both delay-700 duration-500">
          {faDigits(commute)} دقیقه
        </span>
      ),
    },
    ...NEARBY_JOBS.filter((job) => job.pin && job.minutes <= commute).map((job, index): MapAnchor => {
      const active = job.id === selected
      return {
        id: job.id,
        at: flatPinToMap(center, job.pin!),
        z: active ? 6 : 4,
        children: (
          <button
            aria-label={`${job.title}، ${faDigits(job.minutes)} دقیقه`}
            aria-pressed={active}
            className={cn(
              "ios-press pointer-events-auto absolute bottom-0 left-0 flex -translate-x-1/2 items-center gap-1.5 rounded-[18px] py-1 ps-1 pe-2.5 outline-none",
              "animate-in fade-in zoom-in-75 slide-in-from-top-2 fill-mode-both duration-500 ease-out-expo",
              "transition-[background-color,color,transform] focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              "drop-shadow-[0_8px_12px_rgb(0_0_0/0.06)] drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.06)]",
              active ? "scale-105 bg-brand text-white" : "bg-white text-label"
            )}
            onClick={() => choosePin(job.id)}
            style={{ animationDelay: `${450 + index * 80}ms` }}
            type="button"
          >
            <CompanyMark className="bg-white" name={job.company} radius={14} size={28} tone="white" />
            <span className="flex flex-col items-start whitespace-nowrap leading-[1.5]">
              <span className="text-[12px] font-semibold">{job.pin!.label}</span>
              <span className={cn("text-[10px]", active ? "text-white/85" : "text-label-secondary")}>{faDigits(job.minutes)} دقیقه</span>
            </span>
          </button>
        ),
      }
    }),
  ]

  const choosePin = (id: string) => {
    setSelected(id)
    setType("all")
    requestAnimationFrame(() => rowRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" }))
  }

  return (
    <>
      {/* Map: the same real map, now seen from above */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[520px] overflow-hidden transition-transform duration-500 ease-ios",
          leaving && "scale-105"
        )}
      >
        <TehranMap
          region={region}
          anchors={anchors}
          camera={camera}
          className="inset-0"
          initial={camera}
          move="ease"
          recenterKey={recenter}
          rings={{ center, guides: [], active: RING_METERS[commute], organic: true }}
        />
      </div>

      {/* Top controls */}
      <div className="absolute inset-x-5 top-[max(54px,calc(env(safe-area-inset-top)+10px))] z-20 mx-auto flex h-11 max-w-[390px] items-center justify-center animate-in fade-in slide-in-from-top-2 fill-mode-both delay-200 duration-500 lg:top-[108px]">
        <button
          aria-label="تغییر محدوده و زمان رفت‌وآمد"
          className={cn(
            GLASS,
            "flex h-11 items-center gap-1.5 rounded-[22px] px-4 outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
          )}
          onClick={onBack}
          type="button"
        >
          <img alt="" className="size-[18px]" src={`${A}/map-pin.svg`} />
          <span className="text-[14px] leading-[1.5] font-semibold text-label">
            {area} • {faDigits(commute)} دقیقه
          </span>
          <img alt="" className="size-3.5" src={`${A}/chevron-down.svg`} />
        </button>
        <Link
          aria-label="فیلترها"
          className={cn(GLASS, "absolute end-0 flex size-11 items-center justify-center rounded-full")}
          href="/preview/jobs"
          title="فیلترها"
        >
          <img alt="" className="size-[18px]" src={`${A}/sliders.svg`} />
        </Link>
      </div>

      {/* Sheet */}
      <section
        aria-label="فرصت‌های نزدیک"
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[600px] flex-col rounded-t-[32px] bg-white transition-[top,transform] duration-500 ease-ios-spring",
          CARD_SHADOW,
          expanded ? "top-[120px]" : "top-[410px]",
          leaving ? "translate-y-full" : "animate-sheet-in"
        )}
      >
        <GlassAction className="absolute -top-14 end-5" label="موقعیت فعلی من" onClick={() => setRecenter((n) => n + 1)}>
          <img alt="" className="size-5" src={`${A}/gps.svg`} />
        </GlassAction>
        <SheetGrabber expanded={expanded} onToggle={setExpanded} />
        <div className="px-5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[20px] leading-[1.5] font-semibold text-label">{faNumber(count)} فرصت نزدیک تو</h2>
            <button
              className="ios-press flex h-[30px] items-center gap-1 rounded-[15px] bg-label/5 px-2.5 text-[12px] font-medium text-label outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={() => setSort((current) => (current === "near" ? "pay" : "near"))}
              type="button"
            >
              <span className="animate-in fade-in duration-300" key={sort}>
                {sort === "near" ? "نزدیک‌ترین" : "بیشترین حقوق"}
              </span>
              <img alt="" className="size-3" src={`${A}/chevron-down-sm.svg`} />
            </button>
          </div>
          <SegmentedControl className="mt-3" label="نوع همکاری" onValueChange={setType} options={TYPE_OPTIONS} value={type} />
        </div>
        <ul className="mt-1.5 min-h-0 flex-1 overflow-y-auto px-5 pb-32">
          {jobs.map((job, index) => (
            <li
              className={cn(
                "relative animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500 ease-ios",
                index > 0 && "before:absolute before:inset-x-0 before:top-0 before:h-px before:scale-y-50 before:bg-[rgb(60_60_67/0.18)]"
              )}
              key={`${type}-${sort}-${job.id}`}
              ref={(node) => {
                rowRefs.current[job.id] = node
              }}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Link
                className={cn(
                  "-mx-3 flex items-start gap-3 rounded-2xl px-3 py-3.5 outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  job.id === selected ? "bg-tint-brand" : "hover:bg-black/[0.02]"
                )}
                href="/preview/job"
              >
                <CompanyMark name={job.company} radius={12} size={44} />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="text-[15px] leading-[1.5] font-semibold text-label">{job.title}</span>
                  <span className="text-[12px] leading-[1.5] text-label-secondary">
                    {job.company} •{" "}
                    {region === TEHRAN || job.type === "remote"
                      ? job.area
                      : placeName(region, job.pin ? flatPinToMap(center, job.pin) : center)}
                  </span>
                  <span className="flex items-center gap-2">
                    {job.type === "remote" ? (
                      <span className="rounded-lg bg-tint-green px-2 py-[3px] text-[12px] font-semibold text-ios-green-deep">دورکاری</span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-lg bg-ios-blue/10 px-2 py-[3px] text-[12px] font-semibold text-ios-blue">
                        <img alt="" className="size-[13px]" src={job.mode === "metro" ? `${A}/train.svg` : `${A}/walk.svg`} />
                        {faDigits(job.minutes)} دقیقه {MODE_LABEL[job.mode]}
                      </span>
                    )}
                    <span className="text-[12px] leading-[1.5] font-medium text-label">{job.salary}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
          {jobs.length === 0 ? (
            <li className="py-10 text-center text-[14px] text-label-secondary">
              با این فیلتر چیزی این نزدیکی نیست؛ زمان رفت‌وآمد رو بیشتر کن.
            </li>
          ) : null}
        </ul>
      </section>

      <SeekerTabBar />
    </>
  )
}

/* ---------------- Employer: people near my business ---------------- */

function TalentResults({
  region,
  center,
  commute,
  count,
  leaving,
  onBack,
  onSearch,
}: {
  region: Region
  center: LngLat
  commute: Commute
  count: number
  leaving: boolean
  onBack: () => void
  onSearch: Props["onSearch"]
}) {
  const [roles, setRoles] = useState<string[]>([])
  const [recenter, setRecenter] = useState(0)
  const picked = TOP_ROLES.filter((item) => roles.includes(item.role)).reduce((sum, item) => sum + item.count, 0)

  const camera: Camera = { ...flatCamera(center, commute), padding: { top: 0, bottom: 360, left: 0, right: 0 } }
  const heatPoints = useMemo(() => scatter(center), [center])
  const anchors: MapAnchor[] = [
    {
      id: "minutes",
      at: offsetBy(center, 0, RING_METERS[commute]),
      z: 3,
      children: (
        <span className="block w-max -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[10px] bg-ios-blue px-2 py-0.5 text-[11px] leading-[1.5] font-semibold text-white animate-in fade-in fill-mode-both delay-700 duration-500">
          {faDigits(commute)} دقیقه
        </span>
      ),
    },
    {
      id: "business",
      at: center,
      z: 4,
      children: (
        <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2" key={recenter}>
          <span className="city-radar absolute inset-0 rounded-[20px] bg-label/15" />
          <span
            className={cn(
              "relative flex items-center gap-1.5 rounded-[20px] bg-label py-1.5 ps-1.5 pe-3 animate-in fade-in zoom-in-75 slide-in-from-top-3 fill-mode-both delay-300 duration-500 ease-out-expo",
              CARD_SHADOW
            )}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-white/16">
              <img alt="" className="size-4" src={`${A}/business.svg`} />
            </span>
            <span className="whitespace-nowrap text-[12px] leading-[1.5] font-semibold text-white">کسب‌وکار تو</span>
          </span>
        </div>
      ),
    },
  ]

  const toggle = (role: string) =>
    setRoles((current) => (current.includes(role) ? current.filter((item) => item !== role) : [...current, role]))

  return (
    <>
      <div className={cn("absolute inset-0 overflow-hidden transition-transform duration-500 ease-ios", leaving && "scale-105")}>
        <TehranMap
          region={region}
          anchors={anchors}
          camera={camera}
          className="inset-0"
          heat={{ points: heatPoints, visible: true }}
          initial={camera}
          move="ease"
          recenterKey={recenter}
          rings={{ center, guides: [], active: RING_METERS[commute] }}
        />
      </div>

      <div className="absolute inset-x-5 top-[max(54px,calc(env(safe-area-inset-top)+10px))] z-20 mx-auto flex h-11 max-w-[390px] items-center animate-in fade-in slide-in-from-top-2 fill-mode-both delay-200 duration-500 lg:top-[108px]">
        <button
          aria-label="بازگشت"
          className={cn(
            GLASS,
            "flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
          )}
          onClick={onBack}
          title="بازگشت"
          type="button"
        >
          <img alt="" className="size-[18px]" src={`${A}/chevron-right.svg`} />
        </button>
      </div>

      <section
        aria-label="نیروهای نزدیک"
        className={cn(
          "absolute inset-x-2 bottom-2 z-20 mx-auto max-w-[480px] rounded-[40px] bg-white px-5 pt-[22px] pb-6 transition-transform duration-500 ease-ios",
          CARD_SHADOW,
          leaving ? "translate-y-[110%]" : "animate-sheet-in"
        )}
      >
        <GlassAction className="absolute -top-14 end-3" label="موقعیت کسب‌وکار" onClick={() => setRecenter((n) => n + 1)}>
          <img alt="" className="size-5" src={`${A}/gps.svg`} />
        </GlassAction>
        <span aria-hidden="true" className="absolute top-2 left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-[3px] bg-[rgb(60_60_67/0.3)]" />
        <h2 className="text-[20px] leading-[1.5] font-semibold text-label">{faNumber(count)} نفر آماده‌ی کار نزدیک تو</h2>
        <p className="mt-1 text-[13px] leading-[1.5] text-label-secondary">
          تا {faDigits(commute)} دقیقه از کسب‌وکارت • فقط کسایی که خودشون اجازه دادن
        </p>

        <button
          className="ios-press mt-4 flex h-[52px] w-full items-center gap-2.5 rounded-[26px] bg-grouped ps-1.5 pe-4 text-start outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
          onClick={onSearch}
          type="button"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ios-blue">
            <img alt="" className="size-[18px]" src={`${A}/mic-white.svg`} />
          </span>
          <span className="flex-1 text-[14px] text-label-secondary">بگو چه نیرویی لازم داری…</span>
          <img alt="" className="size-[18px]" src={`${A}/magic.svg`} />
        </button>

        <p className="mt-4 text-[13px] leading-[1.5] font-medium text-label">پرتقاضاترین‌های اطرافت</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {TOP_ROLES.map((item, index) => {
            const on = roles.includes(item.role)
            return (
              <button
                aria-pressed={on}
                className={cn(
                  "ios-press flex h-10 items-center justify-between rounded-[18px] px-3.5 outline-none transition-[background-color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  "animate-in fade-in slide-in-from-bottom-1 fill-mode-both duration-500",
                  on ? "bg-tint-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]" : "bg-grouped"
                )}
                key={item.role}
                onClick={() => toggle(item.role)}
                style={{ animationDelay: `${420 + index * 60}ms` }}
                type="button"
              >
                <span className={cn("text-[13px] font-semibold", on ? "text-ios-blue" : "text-label")}>{item.role}</span>
                <span className={cn("text-[12px]", on ? "text-ios-blue" : "text-label-secondary")}>{faNumber(item.count)}</span>
              </button>
            )
          })}
        </div>

        <IosButton
          className="mt-5 w-full"
          onClick={() =>
            showToast(
              picked ? `مأموریت ساخته شد؛ به ${faNumber(picked)} نفر نزدیک خبر می‌دیم` : "مأموریت ساخته شد؛ به آدم‌های نزدیک خبر می‌دیم",
              "success"
            )
          }
          size="lg"
        >
          ساخت مأموریت استخدام
        </IosButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] leading-[1.5] text-label-secondary">
          <img alt="" className="size-[13px]" src={`${A}/lock.svg`} />
          اطلاعات تماس افراد فقط با اجازه‌ی خودشون نشون داده می‌شه.
        </p>
      </section>
    </>
  )
}

/* ---------------- Shared bits ---------------- */

function GlassAction({
  label,
  onClick,
  className,
  children,
}: {
  label: string
  onClick: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        GLASS,
        "flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25",
        className
      )}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  )
}

/** Grabber that expands / collapses the results sheet by tap or a short vertical drag. */
function SheetGrabber({ expanded, onToggle }: { expanded: boolean; onToggle: (expanded: boolean) => void }) {
  const start = useRef<number | null>(null)
  const dragged = useRef(false)
  return (
    <button
      aria-expanded={expanded}
      aria-label={expanded ? "کوچیک کردن فهرست" : "بزرگ کردن فهرست"}
      className="flex h-6 w-full shrink-0 touch-none items-start justify-center pt-2 outline-none"
      onClick={() => {
        if (dragged.current) dragged.current = false
        else onToggle(!expanded)
      }}
      onPointerDown={(event) => {
        start.current = event.clientY
      }}
      onPointerUp={(event) => {
        if (start.current === null) return
        const delta = event.clientY - start.current
        start.current = null
        dragged.current = Math.abs(delta) > 24
        if (delta < -24) onToggle(true)
        else if (delta > 24) onToggle(false)
      }}
      type="button"
    >
      <span className="h-[5px] w-9 rounded-[3px] bg-[rgb(60_60_67/0.3)]" />
    </button>
  )
}

/** The flat results map was drawn on a 390 × 520 view with «you» at (195, 230); 3 m per view pixel. */
function flatPinToMap(center: LngLat, pin: { x: number; y: number }): LngLat {
  return offsetBy(center, (pin.x + 45 - 195) * 3, -(pin.y + 20 - 230) * 3)
}
