"use client"

import { CalendarDays, Eye, Lock, MessageSquare } from "lucide-react"
import { Dialog } from "radix-ui"

import { IosCard, IosList } from "@/components/ios/grouped"
import { IosButton } from "@/components/ios/ios-button"
import { cn } from "@/lib/utils"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

import { formatSalary } from "./preference-sheets"
import { ProfileAvatar, ProfileBackdrop, ProfileIdentity } from "./profile-hero"
import {
  AboutSection,
  CertificatesSection,
  EducationSection,
  ExperienceSection,
  LanguagesSection,
  ResumeSection,
  SkillsSection,
} from "./profile-sections"
import type { ProfileExtras } from "./types"

type EmployerPreviewProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile: SeekerProfile
  extras: ProfileExtras
  openToWork: boolean
  showPhone: boolean
  starredIds: string[]
  onDownloadResume: () => void
}

/** Full-screen, read-only view of the profile exactly as an employer sees it. */
export function EmployerPreview({
  open,
  onOpenChange,
  profile,
  extras,
  openToWork,
  showPhone,
  starredIds,
  onDownloadResume,
}: EmployerPreviewProps) {
  const preferences = extras.preferences
  const facts = [
    preferences?.salary
      ? {
          label: "حقوق درخواستی",
          value: `${formatSalary(preferences.salary)}${preferences.salary.negotiable ? "، قابل مذاکره" : ""}`,
          strong: true,
        }
      : null,
    preferences?.start ? { label: "زمان شروع", value: preferences.start, tone: "green" as const, strong: true } : null,
    preferences?.workTypes.length ? { label: "نوع همکاری", value: preferences.workTypes.join("، ") } : null,
    preferences?.cities.length ? { label: "شهر", value: preferences.cities.join("، ") } : null,
    {
      label: "شماره تماس",
      value: showPhone ? "بعد از دعوت به مصاحبه" : "نمایش داده نمی‌شه",
      locked: true,
    },
  ].filter(Boolean) as { label: string; value: string; strong?: boolean; tone?: "green"; locked?: boolean }[]

  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-grouped outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in"
        >
          <Dialog.Title className="sr-only">پیش‌نمایش از نگاه کارفرما</Dialog.Title>
          <div className="relative isolate min-h-full pb-40">
            <ProfileBackdrop />
            <div className="relative mx-auto flex w-full max-w-[560px] flex-col gap-7 px-5 pt-[max(14px,env(safe-area-inset-top))] lg:max-w-[720px] lg:pt-8">
              <div className="sticky top-[max(10px,env(safe-area-inset-top))] z-10 flex items-center justify-between gap-3 rounded-2xl bg-[rgb(28_28_30/0.9)] py-2.5 ps-3.5 pe-2.5 shadow-[0_6px_16px_rgb(0_0_0/0.15)] backdrop-blur-xl animate-in fade-in-0 slide-in-from-top-2 duration-500">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-7 items-center justify-center rounded-[9px] bg-ios-blue text-white">
                    <Eye aria-hidden="true" className="size-4" strokeWidth={2} />
                  </span>
                  <span className="flex flex-col gap-px">
                    <span className="text-[13px] font-medium text-white">پیش‌نمایش از نگاه کارفرما</span>
                    <span className="text-[11px] font-normal text-label-faint">کارفرما پروفایلت رو دقیقاً همین‌طوری می‌بینه</span>
                  </span>
                </div>
                <Dialog.Close asChild>
                  <button
                    className="ios-press shrink-0 rounded-2xl bg-white px-3 py-[7px] text-[12px] font-medium text-label outline-none hover:bg-white/90 focus-visible:ring-4 focus-visible:ring-white/30"
                    type="button"
                  >
                    بستن
                  </button>
                </Dialog.Close>
              </div>

              <ProfileIdentity
                avatar={<ProfileAvatar fullName={profile.full_name} openToWork={openToWork} photoUrl={extras.photoUrl} />}
                fullName={profile.full_name}
                headline={profile.headline}
                location={profile.location}
                memberSince={profile.created_at}
              />

              <IosCard padding="list">
                <IosList>
                  {facts.map((fact) => (
                    <div className="flex items-center justify-between gap-3 py-[13px]" key={fact.label}>
                      <span className="text-[14px] font-normal text-label-tertiary">{fact.label}</span>
                      <span
                        className={cn(
                          "flex items-center gap-[5px] text-[14px]",
                          fact.locked ? "font-normal text-label-quaternary" : fact.strong ? "font-medium" : "font-normal",
                          fact.tone === "green" ? "text-[#248a3d]" : !fact.locked && "text-label"
                        )}
                      >
                        {fact.locked ? <Lock aria-hidden="true" className="size-3.5" strokeWidth={2} /> : null}
                        {fact.value}
                      </span>
                    </div>
                  ))}
                </IosList>
              </IosCard>

              <ResumeSection onDownload={onDownloadResume} readOnly resume={profile.resume} />
              <AboutSection bio={profile.bio} />
              {extras.experience?.length ? <ExperienceSection items={extras.experience} /> : null}
              {extras.education?.length ? <EducationSection items={extras.education} /> : null}
              {extras.certificates?.length ? <CertificatesSection items={extras.certificates} /> : null}
              {profile.skills.length ? <SkillsSection skills={profile.skills} starredIds={starredIds} /> : null}
              {extras.languages?.length ? <LanguagesSection items={extras.languages} /> : null}
            </div>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-black/[0.04] bg-white/90 px-5 pt-3 pb-[max(22px,env(safe-area-inset-bottom))] backdrop-blur-xl">
            <div className="mx-auto flex max-w-[560px] flex-col items-center gap-2">
              <div aria-disabled="true" className="flex w-full items-center gap-2.5 opacity-45">
                <IosButton className="flex-1 disabled:bg-ios-blue disabled:text-white" disabled size="lg" tabIndex={-1}>
                  <CalendarDays aria-hidden="true" strokeWidth={2} />
                  دعوت به مصاحبه
                </IosButton>
                <IosButton className="w-[110px] bg-tint-blue" disabled size="lg" tabIndex={-1} variant="tinted">
                  <MessageSquare aria-hidden="true" strokeWidth={2} />
                  پیام
                </IosButton>
              </div>
              <p className="text-[11px] font-normal text-label-quaternary">این دکمه‌ها رو کارفرما می‌بینه؛ توی پیش‌نمایش غیرفعالن</p>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
