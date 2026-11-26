"use client"

/* eslint-disable @next/next/no-img-element -- static SVG from the design */

import { Camera, Check, ChevronLeft, EyeOff, FileText, Mail, MapPin, PenLine, Tag, UserRound } from "lucide-react"

import { IconTile, IosCard, IosList, IosSection, Pill } from "@/components/ios/grouped"
import { IosSwitch } from "@/components/ios/ios-switch"
import { ProgressRing } from "@/components/ios/progress-ring"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import type { OpenToWorkAudience } from "@/stores/profile-settings-store"

import { visibleStrengthTasks, type ProfileStrength, type StrengthTaskId } from "./profile-strength"
import type { PerformanceStat } from "./types"

type OpenToWorkCardProps = {
  enabled: boolean
  audience: OpenToWorkAudience
  currentCompany?: string
  hiddenFromCurrentCompany: boolean
  onToggle: (next: boolean) => void
  onAudienceChange: (audience: OpenToWorkAudience) => void
}

export function OpenToWorkCard({
  enabled,
  audience,
  currentCompany,
  hiddenFromCurrentCompany,
  onToggle,
  onAudienceChange,
}: OpenToWorkCardProps) {
  return (
    <IosCard>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            alt=""
            className={cn(
              "size-10 shrink-0 transition-[filter,opacity] duration-300",
              !enabled && "opacity-60 grayscale"
            )}
            src="/figma/profile/status-live.svg"
          />
          <div className="flex min-w-0 flex-col gap-[3px]">
            <label className="text-[15px] font-semibold text-label" htmlFor="open-to-work-switch">
              آماده‌ی به‌کار هستم
            </label>
            <p className="text-[12px] font-normal text-label-tertiary">
              {enabled ? "کارفرماها می‌تونن مستقیم بهت پیشنهاد بدن" : "فعلاً پیشنهاد مستقیم دریافت نمی‌کنی"}
            </p>
          </div>
        </div>
        <IosSwitch checked={enabled} id="open-to-work-switch" onCheckedChange={onToggle} />
      </div>

      {/* Collapses smoothly when the switch is turned off */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-ios",
          enabled ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden" inert={!enabled}>
          <div className="flex flex-col gap-3.5 pt-3.5">
            <p className="text-[12px] font-normal text-label-tertiary">چه کسی این وضعیت رو ببینه؟</p>
            <SegmentedControl
              label="چه کسی وضعیت آماده‌ی به‌کار را ببیند"
              onValueChange={onAudienceChange}
              options={[
                { value: "employers", label: "فقط کارفرماها" },
                { value: "all", label: "همه" },
              ]}
              value={audience}
            />
            {currentCompany && hiddenFromCurrentCompany ? (
              <p className="flex items-center gap-1.5 text-[11px] font-normal text-label-quaternary">
                <EyeOff aria-hidden="true" className="size-3.5" strokeWidth={2} />
                شرکت فعلی‌ات ({currentCompany}) این وضعیت رو نمی‌بینه
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </IosCard>
  )
}

const taskIcons: Record<StrengthTaskId, React.ReactNode> = {
  photo: <Camera strokeWidth={2.1} />,
  skills: <Tag strokeWidth={2.1} />,
  email: <Mail strokeWidth={2.1} />,
  resume: <FileText strokeWidth={2.1} />,
  bio: <PenLine strokeWidth={2.1} />,
  headline: <UserRound strokeWidth={2.1} />,
  location: <MapPin strokeWidth={2.1} />,
}

export function ProfileStrengthCard({
  strength,
  onTask,
}: {
  strength: ProfileStrength
  onTask: (id: StrengthTaskId) => void
}) {
  const isComplete = strength.remaining === 0
  const tasks = visibleStrengthTasks(strength)

  return (
    <IosCard>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-[3px]">
          <p className="text-[16px] font-semibold text-label">
            {isComplete ? "پروفایلت کامله" : `پروفایلت ${faDigits(strength.percent)}٪ کامله`}
          </p>
          <p className="text-[12px] font-normal text-label-tertiary">
            {isComplete
              ? "کارفرماها همه‌ی اطلاعاتت رو می‌بینن"
              : `${faDigits(strength.remaining)} قدم تا پروفایل کامل و ۳ برابر بازدید بیشتر`}
          </p>
        </div>
        <ProgressRing label="درصد تکمیل پروفایل" value={strength.percent} />
      </div>

      <IosList className="mt-3.5">
        {tasks.map((task) =>
          task.done ? (
            <div className="flex items-center justify-between gap-3 py-[11px]" key={task.id}>
              <span className="flex items-center gap-2.5">
                <IconTile className="bg-tint-green text-ios-green">
                  <Check strokeWidth={2.6} />
                </IconTile>
                <span className="text-[14px] font-normal text-label-quaternary">{task.doneLabel}</span>
              </span>
              <span className="text-[12px] font-medium text-ios-green">انجام شد</span>
            </div>
          ) : (
            <button
              className="relative flex w-full items-center justify-between gap-3 py-[11px] outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.025] active:before:bg-black/[0.06] focus-visible:before:bg-ios-blue/[0.06]"
              key={task.id}
              onClick={() => onTask(task.id)}
              type="button"
            >
              <span className="flex items-center gap-2.5">
                <IconTile>{taskIcons[task.id]}</IconTile>
                <span className="text-[14px] font-medium text-label">{task.label}</span>
              </span>
              <span className="flex items-center gap-0.5">
                <Pill>+{faDigits(task.gain)}٪</Pill>
                <ChevronLeft aria-hidden="true" className="size-4 text-label-faint" strokeWidth={2.4} />
              </span>
            </button>
          )
        )}
      </IosList>
    </IosCard>
  )
}

export function PerformanceSection({ stats }: { stats: PerformanceStat[] }) {
  return (
    <IosSection id="performance" subtitle="۷ روز گذشته" title="عملکرد پروفایل">
      <div className="grid grid-cols-3 gap-2.5">
        {stats.map((stat) => (
          <div className="flex flex-col gap-1 rounded-[18px] bg-white p-3.5 shadow-ios-card" key={stat.id}>
            <div className="flex items-center gap-1.5">
              <span className="text-[22px] leading-tight font-bold text-label">{faNumber(stat.value)}</span>
              {stat.badge ? (
                <Pill className="rounded-[7px] px-1.5 py-0.5 text-[10px]" tone={stat.badge.tone}>
                  {stat.badge.label}
                </Pill>
              ) : null}
            </div>
            <span className="text-[11px] font-normal text-label-tertiary">{stat.label}</span>
          </div>
        ))}
      </div>
    </IosSection>
  )
}
