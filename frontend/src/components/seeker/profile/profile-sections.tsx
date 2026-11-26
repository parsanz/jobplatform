"use client"

/* eslint-disable @next/next/no-img-element -- static design assets and company logos */

import {
  ArrowLeftRight,
  ChevronLeft,
  CircleHelp,
  Download,
  Ellipsis,
  Eye,
  GraduationCap,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Settings,
  Star,
  Upload,
} from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { IconTile, IosCard, IosList, IosSection, ListRow, Pill, SectionAction } from "@/components/ios/grouped"
import { IosButton } from "@/components/ios/ios-button"
import { IosSwitch } from "@/components/ios/ios-switch"
import { faDigits, faFileSize, faRelativeTime } from "@/lib/format/fa"
import { formatDuration, formatPeriod } from "@/lib/format/jalali"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import type { ProfileSkillSummary, ResumeSummary } from "@/lib/validations/seeker-profile"

import { formatSalary } from "./preference-sheets"
import {
  LANGUAGE_LEVELS,
  type CertificateItem,
  type EducationItem,
  type ExperienceItem,
  type JobPreferences,
  type LanguageItem,
} from "./types"

/* ───────────────────────────── shared bits ───────────────────────────── */

export function PdfIcon({ className }: { className?: string }) {
  return <img alt="" className={cn("h-[58px] w-[50px] shrink-0", className)} src="/figma/profile/pdf-3d.svg" />
}

/** Tappable wrapper that gives a row the native pressed highlight. */
function RowButton({ onClick, children, className }: { onClick?: () => void; children: React.ReactNode; className?: string }) {
  if (!onClick) return <div className={className}>{children}</div>
  return (
    <button
      className={cn(
        "relative w-full text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors before:duration-200 hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]",
        className
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}

function EmptyCard({ text, actionLabel, onAction }: { text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <IosCard className="flex flex-col items-center gap-2 py-6 text-center">
      <p className="text-[14px] font-normal text-label-tertiary">{text}</p>
      {onAction && actionLabel ? (
        <IosButton onClick={onAction} size="xs" variant="tinted">
          <Plus aria-hidden="true" strokeWidth={2.4} />
          {actionLabel}
        </IosButton>
      ) : null}
    </IosCard>
  )
}

/* ───────────────────────────── Resume ───────────────────────────── */

type ResumeSectionProps = {
  resume: ResumeSummary | null
  insightsCount?: number
  onUpload?: () => void
  onView?: () => void
  onDownload: () => void
  onReviewInsights?: () => void
  onBuilder?: () => void
  /** Employer preview: only a download button. */
  readOnly?: boolean
}

export function ResumeSection({
  resume,
  insightsCount,
  onUpload,
  onView,
  onDownload,
  onReviewInsights,
  onBuilder,
  readOnly,
}: ResumeSectionProps) {
  return (
    <IosSection id="resume" title="رزومه">
      <IosCard className="flex flex-col gap-3.5">
        {resume ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <PdfIcon className="-my-1 -ms-0.5" />
                <div className="flex min-w-0 flex-col gap-[3px]">
                  <p className="truncate text-start text-[14px] font-medium text-label" dir="ltr">
                    {resume.original_filename}
                  </p>
                  <p className="text-[12px] font-normal whitespace-pre text-label-tertiary">
                    {faFileSize(resume.size_bytes)}
                    {"  •  "}
                    {faRelativeTime(resume.uploaded_at)}
                  </p>
                </div>
              </div>
              {readOnly ? null : <ResumeMenu onDownload={onDownload} onReplace={onUpload} />}
            </div>
            {readOnly ? (
              <IosButton className="w-full bg-tint-blue hover:bg-[#dfeeff]" onClick={onDownload} size="sm" variant="tinted">
                <Download aria-hidden="true" strokeWidth={2} />
                دانلود رزومه
              </IosButton>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <IosButton onClick={onView} size="sm" variant="tinted">
                  <Eye aria-hidden="true" strokeWidth={2} />
                  مشاهده
                </IosButton>
                <IosButton onClick={onUpload} size="sm" variant="tinted">
                  <ArrowLeftRight aria-hidden="true" strokeWidth={2} />
                  جایگزینی فایل
                </IosButton>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-3 text-center">
            <PdfIcon />
            <p className="mt-1 text-[15px] font-medium text-label">
              {readOnly ? "رزومه‌ای آپلود نشده" : "هنوز رزومه‌ای آپلود نکردی"}
            </p>
            {readOnly ? null : (
              <>
                <p className="text-[12px] font-normal text-label-tertiary">کارفرماها قبل از هر چیز رزومه‌ات رو می‌بینن</p>
                <IosButton className="mt-2" onClick={onUpload} size="xs">
                  <Upload aria-hidden="true" strokeWidth={2.2} />
                  آپلود رزومه
                </IosButton>
              </>
            )}
          </div>
        )}

        {!readOnly && resume && insightsCount ? (
          <div className="flex flex-col items-start gap-2.5 rounded-2xl bg-gradient-to-l from-[#f1ebff] to-[#e6f0ff] p-3.5 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <div className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px]"
                style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6 0%, #007aff 71%)" }}
              >
                <img alt="" className="size-4" src="/figma/profile/spark.svg" />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="text-[13px] font-medium text-label">
                  {faDigits(insightsCount)} مورد تازه توی رزومه‌ات پیدا کردیم
                </p>
                <p className="text-[11px] leading-[18px] font-normal text-label-secondary">
                  سابقه‌ی کار، مهارت و مدرک؛ با یه تأیید به پروفایل اضافه می‌شن
                </p>
              </div>
            </div>
            <IosButton className="h-auto py-2" onClick={onReviewInsights} size="xs">
              بررسی و افزودن
            </IosButton>
          </div>
        ) : null}

        {!readOnly && onBuilder ? (
          <button
            className="ios-press flex items-center justify-between rounded-lg pt-0.5 text-[13px] font-normal text-label outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={onBuilder}
            type="button"
          >
            ساخت رزومه‌ی حرفه‌ای با رزومه‌ساز {fa.app.name}
            <ChevronLeft aria-hidden="true" className="size-4 text-label-faint" strokeWidth={2.2} />
          </button>
        ) : null}
      </IosCard>
    </IosSection>
  )
}

function ResumeMenu({ onDownload, onReplace }: { onDownload: () => void; onReplace?: () => void }) {
  const items = [
    { label: "دانلود فایل", icon: <Download strokeWidth={1.8} />, onSelect: onDownload },
    ...(onReplace ? [{ label: "جایگزینی فایل", icon: <ArrowLeftRight strokeWidth={1.8} />, onSelect: onReplace }] : []),
  ]
  return (
    <DropdownMenu.Root dir="rtl">
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="گزینه‌های رزومه"
          className="ios-press inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-grouped text-label outline-none hover:bg-[#e9e9ef] focus-visible:ring-2 focus-visible:ring-ios-blue/40 data-[state=open]:bg-[#e2e2e8]"
          type="button"
        >
          <Ellipsis aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="z-50 min-w-[220px] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-hidden rounded-[22px] bg-white/85 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14),0_0_1px_rgb(0_0_0/0.1)] backdrop-blur-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
          sideOffset={8}
        >
          {items.map((item) => (
            <DropdownMenu.Item
              className="flex h-11 cursor-pointer items-center justify-between gap-6 rounded-[14px] px-3.5 text-[15px] font-normal text-label outline-none select-none data-[highlighted]:bg-black/[0.05] [&_svg]:size-[18px]"
              key={item.label}
              onSelect={item.onSelect}
            >
              {item.label}
              {item.icon}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/* ───────────────────────────── About ───────────────────────────── */

export function AboutSection({ bio, onEdit }: { bio: string; onEdit?: () => void }) {
  return (
    <IosSection
      action={
        onEdit ? (
          <SectionAction icon={<Pencil strokeWidth={2} />} onClick={onEdit}>
            ویرایش
          </SectionAction>
        ) : undefined
      }
      id="about"
      title="درباره‌ی من"
    >
      <IosCard>
        {bio.trim() ? (
          <p className="text-[14px] leading-[26px] font-normal whitespace-pre-line text-label-secondary [text-wrap:pretty]">
            {bio}
          </p>
        ) : onEdit ? (
          <button
            className="w-full rounded-lg text-start text-[14px] leading-[25px] font-normal text-label-faint outline-none hover:text-label-quaternary focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={onEdit}
            type="button"
          >
            چند خط درباره‌ی تجربه‌ها و هدف شغلیت بنویس؛ کارفرماها اول این بخش رو می‌خونن.
          </button>
        ) : (
          <p className="text-[14px] font-normal text-label-faint">توضیحی نوشته نشده</p>
        )}
      </IosCard>
    </IosSection>
  )
}

/* ─────────────────────── Experience & education ─────────────────────── */

function CompanyLogo({ name, logoUrl }: { name: string; logoUrl?: string }) {
  if (logoUrl) {
    return (
      <span className="relative inline-flex size-11 shrink-0 overflow-hidden rounded-[13px] border border-hairline bg-white shadow-[0_1px_3px_rgb(0_0_0/0.05)]">
        <img alt={name} className="size-full object-contain" src={logoUrl} />
      </span>
    )
  }
  return (
    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#eef2f8] to-[#e3e8f1] text-[15px] font-normal text-label-tertiary">
      {name.trim().charAt(0)}
    </span>
  )
}

export function ExperienceSection({
  items,
  onAdd,
  onEdit,
}: {
  items: ExperienceItem[]
  onAdd?: () => void
  onEdit?: (item: ExperienceItem) => void
}) {
  return (
    <IosSection
      action={
        onAdd ? (
          <SectionAction icon={<Plus strokeWidth={2.2} />} onClick={onAdd}>
            افزودن
          </SectionAction>
        ) : undefined
      }
      id="experience"
      title="سوابق کاری"
    >
      {items.length === 0 ? (
        <EmptyCard actionLabel="افزودن سابقه" onAction={onAdd} text="هنوز سابقه‌ی کاری اضافه نکردی" />
      ) : (
        <IosCard className="py-1.5" padding="list">
          <IosList>
            {items.map((item) => (
              <RowButton key={item.id} onClick={onEdit ? () => onEdit(item) : undefined}>
                <div className="flex items-start gap-3 py-3.5 animate-in fade-in-0 duration-500">
                  <CompanyLogo logoUrl={item.logoUrl} name={item.company} />
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <p className="text-[15px] font-medium text-label">{item.title}</p>
                    <p className="text-[13px] font-normal whitespace-pre text-label-secondary">
                      {item.company}
                      {"  •  "}
                      {item.employment}
                    </p>
                    <p className="text-[12px] font-normal whitespace-pre text-label-quaternary">
                      {formatPeriod(item.start, item.end)}
                      {"  •  "}
                      {formatDuration(item.start, item.end)}
                    </p>
                    {item.summary ? (
                      <p className="text-[12px] leading-5 font-normal text-label-secondary">{item.summary}</p>
                    ) : null}
                  </div>
                  {onEdit ? (
                    <ChevronLeft aria-hidden="true" className="mt-3 size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
                  ) : null}
                </div>
              </RowButton>
            ))}
          </IosList>
        </IosCard>
      )}
    </IosSection>
  )
}

export function EducationSection({
  items,
  onAdd,
  onEdit,
}: {
  items: EducationItem[]
  onAdd?: () => void
  onEdit?: (item: EducationItem) => void
}) {
  return (
    <IosSection
      action={
        onAdd ? (
          <SectionAction icon={<Plus strokeWidth={2.2} />} onClick={onAdd}>
            افزودن
          </SectionAction>
        ) : undefined
      }
      id="education"
      title="تحصیلات"
    >
      {items.length === 0 ? (
        <EmptyCard actionLabel="افزودن تحصیلات" onAction={onAdd} text="هنوز مدرک تحصیلی اضافه نکردی" />
      ) : (
        <IosCard padding="list">
          <IosList>
            {items.map((item) => (
              <RowButton key={item.id} onClick={onEdit ? () => onEdit(item) : undefined}>
                <div className="flex items-start gap-3 py-4 animate-in fade-in-0 duration-500">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-grouped">
                    <img alt="" className="size-[30px]" src="/figma/profile/cap-3d.svg" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <p className="text-[15px] font-medium text-label">
                      {item.level} {item.field}
                    </p>
                    <p className="text-[13px] font-normal text-label-secondary">{item.school}</p>
                    <p className="text-[12px] font-normal text-label-quaternary">
                      {faDigits(item.startYear)} تا {item.endYear ? faDigits(item.endYear) : "اکنون"}
                    </p>
                  </div>
                  {onEdit ? (
                    <ChevronLeft aria-hidden="true" className="mt-3 size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
                  ) : null}
                </div>
              </RowButton>
            ))}
          </IosList>
        </IosCard>
      )}
    </IosSection>
  )
}

export function CertificatesSection({ items }: { items: CertificateItem[] }) {
  return (
    <IosSection id="certificates" title="دوره‌ها و گواهی‌ها">
      <IosCard padding="list">
        <IosList>
          {items.map((item) => (
            <div className="flex items-center gap-3 py-3.5 animate-in fade-in-0 duration-500" key={item.id}>
              <IconTile className="rounded-[11px] bg-[#f1ebff] text-[#6d28d9]" size={36}>
                <GraduationCap strokeWidth={1.8} />
              </IconTile>
              <div className="flex flex-col gap-0.5">
                <p className="text-[14px] font-medium text-label">{item.title}</p>
                <p className="text-[12px] font-normal whitespace-pre text-label-quaternary">{item.meta}</p>
              </div>
            </div>
          ))}
        </IosList>
      </IosCard>
    </IosSection>
  )
}

/* ───────────────────────────── Skills ───────────────────────────── */

export function SkillsSection({
  skills,
  starredIds,
  onEdit,
}: {
  skills: ProfileSkillSummary[]
  starredIds: string[]
  onEdit?: () => void
}) {
  const ordered = [...skills].sort((a, b) => Number(starredIds.includes(b.id)) - Number(starredIds.includes(a.id)))
  return (
    <IosSection
      action={
        onEdit ? (
          <SectionAction icon={<Plus strokeWidth={2.2} />} onClick={onEdit}>
            افزودن
          </SectionAction>
        ) : undefined
      }
      id="skills"
      title="مهارت‌ها"
    >
      <IosCard className="flex flex-col gap-3.5">
        <div className="flex flex-wrap gap-2">
          {ordered.map((skill) => {
            const starred = starredIds.includes(skill.id)
            return (
              <span
                className={cn(
                  "inline-flex items-center gap-[5px] rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-300",
                  starred ? "bg-tint-blue text-ios-blue-deep" : "bg-grouped text-label"
                )}
                key={skill.id}
              >
                {skill.name_fa}
                {starred ? <Star aria-label="ستاره‌دار" className="size-3 fill-ios-blue text-ios-blue" strokeWidth={0} /> : null}
              </span>
            )
          })}
          {onEdit ? (
            <button
              className="ios-press inline-flex items-center gap-1 rounded-xl border border-dashed border-[#b5d4ff] px-3 py-[7px] text-[13px] font-medium text-ios-blue outline-none hover:bg-tint-blue/60 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={onEdit}
              type="button"
            >
              <Plus aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
              افزودن مهارت
            </button>
          ) : null}
        </div>
        {onEdit ? (
          <p className="text-[11px] font-normal text-label-quaternary">
            {skills.length === 0
              ? "مهارت‌هات رو از فهرست انتخاب کن تا آگهی‌های مناسب‌تری ببینی"
              : "مهارت‌های ستاره‌دار رو کارفرما اول از همه می‌بینه"}
          </p>
        ) : null}
      </IosCard>
    </IosSection>
  )
}

/* ───────────────────────────── Languages ───────────────────────────── */

function LevelDots({ level }: { level: number }) {
  return (
    <span aria-label={`سطح ${faDigits(level)} از ۵`} className="flex items-center gap-1" role="img">
      {Array.from({ length: 5 }, (_, index) => (
        <span
          className={cn("size-[7px] rounded-full transition-colors duration-300", index < level ? "bg-ios-blue" : "bg-hairline")}
          key={index}
        />
      ))}
    </span>
  )
}

export function LanguagesSection({ items, onEdit }: { items: LanguageItem[]; onEdit?: () => void }) {
  return (
    <IosSection
      action={
        onEdit ? (
          <SectionAction icon={<Pencil strokeWidth={2} />} onClick={onEdit}>
            ویرایش
          </SectionAction>
        ) : undefined
      }
      id="languages"
      title="زبان‌ها"
    >
      {items.length === 0 ? (
        <EmptyCard actionLabel="افزودن زبان" onAction={onEdit} text="هنوز زبانی اضافه نکردی" />
      ) : (
        <IosCard padding="list">
          <IosList>
            {items.map((item) => (
              <div className="flex items-center justify-between py-[13px]" key={item.id}>
                <span className="text-[15px] font-normal text-label">{item.name}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[13px] font-normal text-label-tertiary">{LANGUAGE_LEVELS[item.level - 1]}</span>
                  <LevelDots level={item.level} />
                </span>
              </div>
            ))}
          </IosList>
        </IosCard>
      )}
    </IosSection>
  )
}

/* ───────────────────────────── Preferences ───────────────────────────── */

export type PreferenceRowKind = "titles" | "workTypes" | "cities" | "salary" | "start"

export function preferenceRows(preferences: JobPreferences) {
  return [
    { kind: "titles" as const, label: "عنوان‌های شغلی", value: preferences.titles.join("، ") },
    { kind: "workTypes" as const, label: "نوع همکاری", value: preferences.workTypes.join("، ") },
    { kind: "cities" as const, label: "شهر", value: preferences.cities.join("، ") },
    {
      kind: "salary" as const,
      label: "حقوق درخواستی",
      value: formatSalary(preferences.salary) ?? "",
      isPrivate: preferences.salary?.employersOnly,
    },
    { kind: "start" as const, label: "زمان شروع", value: preferences.start ?? "" },
  ]
}

export function PreferencesSection({
  preferences,
  onSelect,
}: {
  preferences: JobPreferences
  onSelect: (kind: PreferenceRowKind) => void
}) {
  return (
    <IosSection id="preferences" subtitle="برای پیشنهادهای دقیق‌تر؛ فقط کارفرماها می‌بینن" title="ترجیحات شغلی">
      <IosCard padding="list">
        <IosList>
          {preferenceRows(preferences).map((row) => (
            <ListRow
              chevron
              key={row.kind}
              onClick={() => onSelect(row.kind)}
              title={row.label}
              titleClassName="font-normal text-[15px]"
              value={
                <span className="flex max-w-[190px] items-center gap-1.5">
                  {row.isPrivate ? (
                    <Pill className="rounded-[7px] px-1.5 py-0.5 text-[10px] font-medium" tone="gray">
                      <Lock aria-hidden="true" strokeWidth={2.2} />
                      خصوصی
                    </Pill>
                  ) : null}
                  <span className={cn("truncate", !row.value && "text-ios-blue")}>{row.value || "انتخاب کن"}</span>
                </span>
              }
            />
          ))}
        </IosList>
      </IosCard>
    </IosSection>
  )
}

/* ───────────────────────────── Privacy ───────────────────────────── */

type PrivacyToggle = {
  id: string
  title: string
  subtitle: string
  checked: boolean
  onChange: (value: boolean) => void
}

export function PrivacySection({ toggles }: { toggles: PrivacyToggle[] }) {
  return (
    <IosSection id="privacy" title="حریم خصوصی و دیده‌شدن">
      <IosCard padding="list">
        <IosList>
          {toggles.map((toggle) => (
            <div className="flex items-center justify-between gap-3 py-3" key={toggle.id}>
              <div className="flex min-w-0 flex-col gap-0.5">
                <label className="text-[15px] font-normal text-label" htmlFor={`privacy-${toggle.id}`}>
                  {toggle.title}
                </label>
                <p className="text-[12px] font-normal text-label-quaternary">{toggle.subtitle}</p>
              </div>
              <IosSwitch checked={toggle.checked} id={`privacy-${toggle.id}`} onCheckedChange={toggle.onChange} />
            </div>
          ))}
        </IosList>
      </IosCard>
    </IosSection>
  )
}

/* ───────────────────────────── Account ───────────────────────────── */

export function AccountSection({ onSettings, onLogout }: { onSettings: () => void; onLogout: () => void }) {
  return (
    <section aria-label="حساب کاربری" className="flex flex-col items-center gap-3" id="account">
      <IosCard className="w-full" padding="list">
        <IosList>
          <ListRow
            chevron
            leading={
              <IconTile className="rounded-[9px] bg-label-quaternary text-white" size={30}>
                <Settings strokeWidth={1.9} />
              </IconTile>
            }
            onClick={onSettings}
            title="تنظیمات حساب"
            titleClassName="text-[15px] font-normal"
          />
          <ListRow
            chevron
            href="/faq"
            leading={
              <IconTile className="rounded-[9px] bg-ios-blue text-white" size={30}>
                <CircleHelp strokeWidth={1.9} />
              </IconTile>
            }
            title="راهنما و پشتیبانی"
            titleClassName="text-[15px] font-normal"
          />
          <ListRow
            leading={
              <IconTile className="rounded-[9px] bg-ios-red text-white" size={30}>
                <LogOut className="rtl:-scale-x-100" strokeWidth={1.9} />
              </IconTile>
            }
            onClick={onLogout}
            title="خروج از حساب"
            titleClassName="text-[15px] font-normal text-ios-red"
          />
        </IosList>
      </IosCard>
      <p className="text-[11px] font-normal text-label-faint">{fa.app.name} · نسخه‌ی ۱٫۰٫۰</p>
    </section>
  )
}
