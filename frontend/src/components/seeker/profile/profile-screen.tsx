"use client"

import { cloneElement, useMemo, useState } from "react"

import { IosAlert } from "@/components/ios/ios-alert"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"
import { useProfileSettingsStore } from "@/stores/profile-settings-store"
import { showToast } from "@/stores/toast-store"

import { EditProfileSheet, type EditProfileField } from "./edit-profile-sheet"
import { EducationSheet } from "./education-sheet"
import { EmployerPreview } from "./employer-preview"
import { ExperienceSheet, type CompanySuggestion } from "./experience-sheet"
import { LanguagesSheet } from "./languages-sheet"
import { PhotoMenu } from "./photo-menu"
import { PreferenceSheet, type PreferenceKind } from "./preference-sheets"
import { OpenToWorkCard, PerformanceSection, ProfileStrengthCard } from "./profile-cards"
import { ProfileAvatar, ProfileBackdrop, ProfileIdentity, ProfileTopBar } from "./profile-hero"
import {
  AboutSection,
  AccountSection,
  CertificatesSection,
  EducationSection,
  ExperienceSection,
  LanguagesSection,
  PreferencesSection,
  PrivacySection,
  ResumeSection,
  SkillsSection,
} from "./profile-sections"
import { computeProfileStrength, type StrengthTaskId } from "./profile-strength"
import { ResumeReviewSheet, type ResumeSelection } from "./resume-review-sheet"
import { ResumeSheet } from "./resume-sheet"
import { ShareSheet } from "./share-sheet"
import { SkillsSheet } from "./skills-sheet"
import type { EducationItem, ExperienceItem, ProfileExtras, ProfileScreenProps } from "./types"

type OpenSheet = "edit" | "skills" | "resume" | "share" | "experience" | "education" | "languages" | "review" | null

const comingSoon = (title: string) =>
  showToast(title, "default", { description: "این بخش در نسخه‌ی بعدی فعال می‌شه" })

/** Shared shell used by the live page, the preview and the loading skeleton. */
export function ProfileLayout({
  topBar,
  identity,
  aside,
  children,
}: {
  topBar: React.ReactNode
  identity: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-32 lg:pb-16">
      <ProfileBackdrop />
      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1120px] lg:px-8 lg:pt-8">
        <div className="ios-enter">{topBar}</div>
        <div className="mt-3.5 lg:mt-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <aside className="ios-stagger flex flex-col gap-7">
            {identity}
            {aside}
          </aside>
          <div className="ios-stagger mt-7 flex flex-col gap-8 lg:mt-0">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Example companies for the experience form's autocomplete (sample data, no real brands). */
const COMPANY_SUGGESTIONS: CompanySuggestion[] = [
  { name: "گروه ماموت", meta: "تولیدی و صنعتی  •  تهران" },
  { name: "پوشاک آرین", meta: "خرده‌فروشی پوشاک  •  تهران" },
  { name: "خودروپلاس", meta: "خرید و فروش خودرو  •  تهران" },
  { name: "آژانس تبلیغاتی نوآ", meta: "تبلیغات و بازاریابی  •  تهران" },
  { name: "کتاب‌فروشی شهر", meta: "خرده‌فروشی  •  کرج" },
  { name: "هلدینگ ماهان", meta: "سرمایه‌گذاری  •  تهران" },
]

export function ProfileScreen({
  profile,
  extras,
  actions,
  skillsCatalog,
  skillsCatalogLoading,
  shareUrl,
}: ProfileScreenProps) {
  const [sheet, setSheet] = useState<OpenSheet>(null)
  const [preferenceKind, setPreferenceKind] = useState<PreferenceKind | null>(null)
  const [editFocus, setEditFocus] = useState<EditProfileField | undefined>()
  const [editingExperience, setEditingExperience] = useState<ExperienceItem | null>(null)
  const [editingEducation, setEditingEducation] = useState<EducationItem | null>(null)
  const [employerPreview, setEmployerPreview] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)

  const settings = useProfileSettingsStore()
  const strength = useMemo(() => computeProfileStrength(profile, extras), [profile, extras])
  const saveExtras = actions.saveExtras
  const canEditExtras = Boolean(saveExtras)
  const showVisibility = Boolean(extras.visibilitySettings)
  const companies = useMemo(() => {
    const own = (extras.experience ?? []).map((item) => ({ name: item.company, meta: item.title, logoUrl: item.logoUrl }))
    const names = new Set(own.map((item) => item.name))
    return [...own, ...COMPANY_SUGGESTIONS.filter((item) => !names.has(item.name))]
  }, [extras.experience])

  /** Saves a change to the extra sections and offers an undo for destructive edits. */
  const updateExtras = async (patch: Partial<ProfileExtras>, undo?: { message: string; description?: string }) => {
    if (!saveExtras) return
    const previous = extras
    await saveExtras({ ...extras, ...patch })
    if (undo) {
      showToast(undo.message, "success", {
        description: undo.description,
        action: { label: "بازگردانی", onClick: () => void saveExtras(previous) },
      })
    }
  }

  const openEdit = (field?: EditProfileField) => {
    setEditFocus(field)
    setSheet("edit")
  }
  const openExperience = (item: ExperienceItem | null) => {
    setEditingExperience(item)
    setSheet("experience")
  }
  const openEducation = (item: EducationItem | null) => {
    setEditingEducation(item)
    setSheet("education")
  }

  const handleTask = (id: StrengthTaskId) => {
    switch (id) {
      case "skills":
        return setSheet("skills")
      case "resume":
        return setSheet("resume")
      case "bio":
        return openEdit("bio")
      case "headline":
        return openEdit("headline")
      case "location":
        return openEdit("location")
      case "photo":
        return actions.uploadPhoto
          ? document.querySelector<HTMLButtonElement>("[aria-label='تغییر عکس پروفایل']")?.click()
          : comingSoon("آپلود عکس پروفایل")
      case "email":
        return comingSoon("تأیید ایمیل")
    }
  }

  const handleOpenToWork = (next: boolean) => {
    if (next) {
      settings.setOpenToWork(true)
      showToast("آماده‌ی به‌کار روشن شد", "success", { description: "کارفرماها می‌تونن مستقیم بهت پیشنهاد بدن" })
    } else {
      setConfirmOff(true)
    }
  }

  const safely = async (task: () => Promise<void>, failure: string) => {
    try {
      await task()
    } catch {
      showToast(failure, "destructive")
    }
  }

  const handlePhoto = async (file: File) => {
    if (!actions.uploadPhoto) return
    await safely(async () => {
      const url = await actions.uploadPhoto!(file)
      await updateExtras({ photoUrl: url })
      showToast("عکس پروفایلت به‌روز شد", "success")
    }, "عکس ذخیره نشد؛ دوباره امتحان کن")
  }

  /* Resume review → add selected items, with an undo that restores everything. */
  const projectedPercent = (selection: ResumeSelection) => {
    const extraSkills = selection.skills.map((name) => ({ id: name, name_fa: name, name_en: name, slug: name }))
    return computeProfileStrength({ ...profile, skills: [...profile.skills, ...extraSkills] }, extras).percent
  }
  const confirmReview = async (selection: ResumeSelection) => {
    const previousExtras = extras
    const previousSkillIds = profile.skills.map((skill) => skill.id)
    const count = selection.experience.length + selection.skills.length + selection.certificates.length
    await safely(async () => {
      await saveExtras?.({
        ...extras,
        experience: [...selection.experience.map((item) => ({ ...item, duplicate: undefined })), ...(extras.experience ?? [])],
        certificates: [...(extras.certificates ?? []), ...selection.certificates],
        resumeInsights: undefined,
      })
      if (selection.skills.length && actions.addSkillsByName) await actions.addSkillsByName(selection.skills)
      showToast("رزومه ذخیره شد", "success", {
        description: `${count.toLocaleString("fa-IR")} مورد به پروفایلت اضافه شد`,
        action: {
          label: "بازگردانی",
          onClick: () => {
            void saveExtras?.(previousExtras)
            void actions.saveSkills(previousSkillIds)
          },
        },
      })
    }, "افزودن انجام نشد؛ دوباره امتحان کن")
  }

  const renderCameraButton = (button: React.ReactElement) =>
    actions.uploadPhoto ? (
      <PhotoMenu
        hasPhoto={Boolean(extras.photoUrl)}
        onPick={(file) => void handlePhoto(file)}
        onRemove={() => void updateExtras({ photoUrl: null }, { message: "عکس پروفایل حذف شد" })}
      >
        {button}
      </PhotoMenu>
    ) : (
      cloneElement(button as React.ReactElement<{ onClick?: () => void }>, {
        onClick: () => comingSoon("تغییر عکس پروفایل"),
      })
    )

  const scrollToAccount = () => document.getElementById("account")?.scrollIntoView({ behavior: "smooth", block: "center" })
  const downloadResume = () => void safely(actions.downloadResume, "دانلود انجام نشد؛ دوباره امتحان کن")
  const insightsCount = extras.resumeInsights
    ? extras.resumeInsights.experience.filter((item) => !item.duplicate).length +
      extras.resumeInsights.skills.length +
      extras.resumeInsights.certificates.length
    : 0

  return (
    <>
      <ProfileLayout
        aside={
          <>
            {showVisibility ? (
              <OpenToWorkCard
                audience={settings.audience}
                currentCompany={extras.currentCompany}
                enabled={settings.openToWork}
                hiddenFromCurrentCompany={settings.hiddenFromCurrentCompany}
                onAudienceChange={settings.setAudience}
                onToggle={handleOpenToWork}
              />
            ) : null}
            <ProfileStrengthCard onTask={handleTask} strength={strength} />
          </>
        }
        identity={
          <ProfileIdentity
            avatar={
              <ProfileAvatar
                fullName={profile.full_name}
                openToWork={showVisibility && settings.openToWork}
                photoUrl={extras.photoUrl}
                renderCameraButton={renderCameraButton}
              />
            }
            fullName={profile.full_name}
            headline={profile.headline}
            location={profile.location}
            memberSince={profile.created_at}
            onAddHeadline={() => openEdit("headline")}
            onEmployerPreview={() => setEmployerPreview(true)}
            onShare={() => setSheet("share")}
          />
        }
        topBar={<ProfileTopBar onSettings={scrollToAccount} onShare={() => setSheet("share")} />}
      >
        {extras.performance?.length ? <PerformanceSection stats={extras.performance} /> : null}

        <ResumeSection
          insightsCount={insightsCount}
          onBuilder={canEditExtras ? () => comingSoon("رزومه‌ساز") : undefined}
          onDownload={downloadResume}
          onReviewInsights={() => setSheet("review")}
          onUpload={() => setSheet("resume")}
          onView={() => void safely(actions.viewResume, "فایل باز نشد؛ دوباره امتحان کن")}
          resume={profile.resume}
        />

        <AboutSection bio={profile.bio} onEdit={() => openEdit("bio")} />

        {canEditExtras || extras.experience?.length ? (
          <ExperienceSection
            items={extras.experience ?? []}
            onAdd={canEditExtras ? () => openExperience(null) : undefined}
            onEdit={canEditExtras ? openExperience : undefined}
          />
        ) : null}

        {canEditExtras || extras.education?.length ? (
          <EducationSection
            items={extras.education ?? []}
            onAdd={canEditExtras ? () => openEducation(null) : undefined}
            onEdit={canEditExtras ? openEducation : undefined}
          />
        ) : null}

        {extras.certificates?.length ? <CertificatesSection items={extras.certificates} /> : null}

        <SkillsSection onEdit={() => setSheet("skills")} skills={profile.skills} starredIds={settings.starredSkillIds} />

        {canEditExtras || extras.languages?.length ? (
          <LanguagesSection
            items={extras.languages ?? []}
            onEdit={canEditExtras ? () => setSheet("languages") : undefined}
          />
        ) : null}

        {extras.preferences ? <PreferencesSection onSelect={setPreferenceKind} preferences={extras.preferences} /> : null}

        {showVisibility ? (
          <PrivacySection
            toggles={[
              {
                id: "searchable",
                title: "قابل جستجو برای کارفرماها",
                subtitle: "کارفرماها می‌تونن پروفایلت رو پیدا کنن",
                checked: settings.searchable,
                onChange: settings.setSearchable,
              },
              {
                id: "hide-current",
                title: "پنهان از شرکت فعلی",
                subtitle: extras.currentCompany
                  ? `${extras.currentCompany} پروفایلت رو نمی‌بینه`
                  : "شرکتی که الان توش کار می‌کنی پروفایلت رو نمی‌بینه",
                checked: settings.hiddenFromCurrentCompany,
                onChange: settings.setHiddenFromCurrentCompany,
              },
              {
                id: "phone",
                title: "نمایش شماره تماس",
                subtitle: "فقط بعد از دعوت به مصاحبه نمایش داده می‌شه",
                checked: settings.showPhone,
                onChange: settings.setShowPhone,
              },
            ]}
          />
        ) : null}

        <AccountSection onLogout={() => setConfirmLogout(true)} onSettings={() => comingSoon("تنظیمات حساب")} />
      </ProfileLayout>

      <EditProfileSheet
        focusField={editFocus}
        onOpenChange={(open) => setSheet(open ? "edit" : null)}
        onSave={actions.saveProfile}
        open={sheet === "edit"}
        profile={profile}
      />
      <SkillsSheet
        catalog={skillsCatalog}
        catalogLoading={skillsCatalogLoading}
        onOpenChange={(open) => setSheet(open ? "skills" : null)}
        onSave={async (ids, starred): Promise<SeekerProfile> => {
          const saved = await actions.saveSkills(ids)
          settings.setStarredSkillIds(starred)
          return saved
        }}
        open={sheet === "skills"}
        selected={profile.skills}
        starredIds={settings.starredSkillIds}
      />
      <ResumeSheet
        hasResume={Boolean(profile.resume)}
        onOpenChange={(open) => setSheet(open ? "resume" : null)}
        onUpload={actions.uploadResume}
        onUploaded={(review) => {
          if (review && extras.resumeInsights) window.setTimeout(() => setSheet("review"), 450)
        }}
        open={sheet === "resume"}
        showAutofill={Boolean(extras.resumeInsights)}
      />
      {extras.resumeInsights ? (
        <ResumeReviewSheet
          data={extras.resumeInsights}
          onConfirm={confirmReview}
          onOpenChange={(open) => setSheet(open ? "review" : null)}
          open={sheet === "review"}
          projectedPercent={projectedPercent}
        />
      ) : null}
      <ShareSheet
        fullName={profile.full_name}
        onOpenChange={(open) => setSheet(open ? "share" : null)}
        onPublicLinkChange={settings.setPublicLink}
        open={sheet === "share"}
        publicLink={settings.publicLink}
        url={shareUrl}
      />

      {canEditExtras ? (
        <>
          <ExperienceSheet
            companies={companies}
            item={editingExperience}
            onDelete={async (item) => {
              await updateExtras(
                { experience: (extras.experience ?? []).filter((entry) => entry.id !== item.id) },
                { message: "سابقه حذف شد", description: `${item.title} • ${item.company}` }
              )
            }}
            onOpenChange={(open) => setSheet(open ? "experience" : null)}
            onSave={async (item) => {
              const list = extras.experience ?? []
              const exists = list.some((entry) => entry.id === item.id)
              const next = exists ? list.map((entry) => (entry.id === item.id ? item : entry)) : [item, ...list]
              // newest first: ongoing jobs on top, then by start date
              next.sort((a, b) => (a.end ? 0 : 1) - (b.end ? 0 : 1) || b.start.year * 12 + b.start.month - (a.start.year * 12 + a.start.month))
              await updateExtras({ experience: next })
            }}
            open={sheet === "experience"}
          />
          <EducationSheet
            item={editingEducation}
            onDelete={async (item) => {
              await updateExtras(
                { education: (extras.education ?? []).filter((entry) => entry.id !== item.id) },
                { message: "مدرک حذف شد", description: `${item.level} ${item.field}` }
              )
            }}
            onOpenChange={(open) => setSheet(open ? "education" : null)}
            onSave={async (item) => {
              const list = extras.education ?? []
              const exists = list.some((entry) => entry.id === item.id)
              await updateExtras({
                education: exists ? list.map((entry) => (entry.id === item.id ? item : entry)) : [item, ...list],
              })
            }}
            open={sheet === "education"}
          />
          <LanguagesSheet
            items={extras.languages ?? []}
            onOpenChange={(open) => setSheet(open ? "languages" : null)}
            onSave={(languages) => updateExtras({ languages })}
            open={sheet === "languages"}
          />
          {extras.preferences ? (
            <PreferenceSheet
              kind={preferenceKind}
              onOpenChange={(open) => !open && setPreferenceKind(null)}
              onSave={(preferences) => updateExtras({ preferences })}
              preferences={extras.preferences}
              roleLabel={extras.preferences.titles[0] ?? (profile.headline.split("،")[0] || "این شغل")}
            />
          ) : null}
        </>
      ) : null}

      <EmployerPreview
        extras={extras}
        onDownloadResume={downloadResume}
        onOpenChange={setEmployerPreview}
        open={employerPreview}
        openToWork={showVisibility && settings.openToWork}
        profile={profile}
        showPhone={settings.showPhone}
        starredIds={settings.starredSkillIds}
      />

      <IosAlert
        cancelLabel="روشن بمونه"
        confirmLabel="خاموش کن"
        description="کارفرماها دیگه نمی‌تونن مستقیم بهت پیشنهاد کار بدن. درخواست‌هایی که فرستادی سر جاشون می‌مونن."
        destructive
        onConfirm={() => settings.setOpenToWork(false)}
        onOpenChange={setConfirmOff}
        open={confirmOff}
        title="آماده‌ی به‌کار خاموش بشه؟"
      />
      <IosAlert
        cancelLabel="انصراف"
        confirmLabel="خروج"
        description="برای دیدن پروفایل و درخواست‌هات باید دوباره وارد بشی."
        destructive
        onConfirm={() => void actions.logout()}
        onOpenChange={setConfirmLogout}
        open={confirmLogout}
        title="از حسابت خارج می‌شی؟"
      />
    </>
  )
}

/** Shimmering placeholder in the exact shape of the profile while data loads. */
export function ProfileSkeleton() {
  return (
    <ProfileLayout
      aside={<div className="ios-skeleton h-[260px] rounded-[22px]" />}
      identity={
        <div className="flex flex-col items-center gap-3 pt-1.5">
          <div className="ios-skeleton size-[104px] rounded-full" />
          <div className="ios-skeleton mt-3 h-6 w-40 rounded-lg" />
          <div className="ios-skeleton h-4 w-56 rounded-md" />
          <div className="mt-2 flex w-full gap-2.5">
            <div className="ios-skeleton h-[46px] flex-1 rounded-full" />
            <div className="ios-skeleton h-[46px] w-[126px] rounded-full" />
          </div>
        </div>
      }
      topBar={<ProfileTopBar onSettings={() => undefined} onShare={() => undefined} />}
    >
      <span className="sr-only" role="status">
        در حال بارگذاری پروفایل…
      </span>
      {[180, 130, 150].map((height, index) => (
        <div className="flex flex-col gap-3" key={index}>
          <div className="ios-skeleton h-5 w-28 rounded-md" />
          <div className="ios-skeleton rounded-[22px]" style={{ height }} />
        </div>
      ))}
    </ProfileLayout>
  )
}
