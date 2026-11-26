"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

import type { SeekerProfile } from "@/lib/validations/seeker-profile"
import type { Skill } from "@/lib/validations/skills"
import { useProfileSettingsHydrated, useProfileSettingsStore } from "@/stores/profile-settings-store"
import { showToast } from "@/stores/toast-store"

import { ProfileScreen, ProfileSkeleton } from "./profile-screen"
import type { ProfileActions, ProfileExtras } from "./types"

/* Sample content for the design preview (fictional people and companies). */

const DEMO_CATALOG: Skill[] = [
  ["negotiation", "مذاکره", "Negotiation"],
  ["field-sales", "فروش حضوری", "Field sales"],
  ["customer-management", "مدیریت مشتری", "Customer management"],
  ["team-management", "مدیریت تیم", "Team management"],
  ["crm", "کار با CRM", "CRM"],
  ["excel", "اکسل", "Excel"],
  ["b2b-sales", "فروش B2B", "B2B sales"],
  ["sales-management", "مدیریت فروش", "Sales management"],
  ["telesales", "فروش تلفنی", "Telesales"],
  ["sales-analytics", "تحلیل داده‌های فروش", "Sales analytics"],
  ["phone-negotiation", "مذاکره‌ی تلفنی", "Phone negotiation"],
  ["sales-reporting", "گزارش‌نویسی فروش", "Sales reporting"],
  ["powerpoint", "پاورپوینت", "PowerPoint"],
  ["marketing", "بازاریابی", "Marketing"],
  ["presentation", "ارائه و سخنرانی", "Presentation"],
  ["customer-service", "خدمات مشتری", "Customer service"],
  ["digital-marketing", "دیجیتال مارکتینگ", "Digital marketing"],
].map(([slug, name_fa, name_en]) => ({ id: slug, slug, name_fa, name_en }))

const DEMO_PROFILE: SeekerProfile = {
  id: "demo-sepehr",
  full_name: "سپهر سعیدی",
  headline: "کارشناس فروش حضوری، ۳ سال سابقه",
  location: "تهران",
  bio: "سه سال تجربه‌ی فروش حضوری در خرده‌فروشی پوشاک دارم و تیم چهار نفره‌ی فروشگاه رو مدیریت کرده‌ام. فروش ماهانه‌ی شعبه رو در یک سال ۳۵٪ رشد دادم و دنبال نقشی هستم که بتونم مهارت‌هام در مذاکره و مدیریت مشتری رو گسترش بدم.",
  skills: DEMO_CATALOG.slice(0, 6),
  resume: {
    id: "demo-resume",
    original_filename: "Sepehr-Saeidi-CV.pdf",
    size_bytes: 245_760,
    uploaded_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  created_at: "2025-10-05T09:00:00Z",
  updated_at: new Date().toISOString(),
}

const DEMO_EXTRAS: ProfileExtras = {
  photoUrl: null,
  visibilitySettings: true,
  emailVerified: false,
  currentCompany: "پوشاک آرین",
  performance: [
    { id: "views", label: "بازدید کارفرما", value: 48, badge: { label: "+۱۲٪", tone: "green" } },
    { id: "impressions", label: "نمایش در جستجو", value: 126, badge: { label: "+۸٪", tone: "green" } },
    { id: "messages", label: "پیام کارفرما", value: 3, badge: { label: "جدید", tone: "blue" } },
  ],
  resumeInsights: {
    experience: [
      {
        id: "x-1",
        title: "کارآموز بازاریابی",
        company: "آژانس تبلیغاتی نوآ",
        employment: "کارآموزی",
        start: { year: 1400, month: 1 },
        end: { year: 1400, month: 6 },
        summary: "",
      },
      {
        id: "x-2",
        title: "فروشنده‌ی پاره‌وقت",
        company: "کتاب‌فروشی شهر",
        employment: "پاره‌وقت",
        start: { year: 1399, month: 7 },
        end: { year: 1400, month: 3 },
        summary: "",
      },
      {
        id: "x-3",
        title: "کارشناس فروش حضوری",
        company: "پوشاک آرین",
        employment: "تمام‌وقت",
        start: { year: 1402, month: 7 },
        end: null,
        summary: "",
        duplicate: true,
      },
    ],
    skills: ["گزارش‌نویسی فروش", "مذاکره‌ی تلفنی", "پاورپوینت"],
    certificates: [{ id: "c-1", title: "گواهی دوره‌ی تکنیک‌های فروش", meta: "۱۴۰۱  •  ۴۰ ساعت" }],
  },
  experience: [
    {
      id: "exp-1",
      title: "کارشناس فروش حضوری",
      company: "پوشاک آرین",
      employment: "تمام‌وقت",
      start: { year: 1402, month: 7 },
      end: null,
      summary: "مدیریت تیم ۴ نفره‌ی فروش و رشد ۳۵٪ فروش شعبه",
    },
    {
      id: "exp-2",
      title: "کارشناس فروش تلفنی",
      company: "خودروپلاس",
      employment: "تمام‌وقت",
      start: { year: 1401, month: 1 },
      end: { year: 1402, month: 6 },
      summary: "پیگیری لیدها و هماهنگی بازدید کارشناسی خودرو",
    },
  ],
  education: [
    {
      id: "edu-1",
      level: "کارشناسی",
      field: "مدیریت بازرگانی",
      school: "دانشکده‌ی مدیریت و کسب‌وکار",
      startYear: 1396,
      endYear: 1400,
    },
  ],
  certificates: [],
  languages: [
    { id: "fa", name: "فارسی", level: 5 },
    { id: "en", name: "انگلیسی", level: 3 },
  ],
  preferences: {
    titles: ["کارشناس فروش", "سرپرست فروش"],
    workTypes: ["تمام‌وقت", "حضوری"],
    cities: ["تهران", "کرج"],
    salary: { min: 25, max: 30, negotiable: true, employersOnly: true },
    start: "فوری",
  },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const subscribeNoop = () => () => undefined

/** Fully interactive profile with sample data and simulated saving — no backend needed. */
export function ProfilePreview() {
  const [profile, setProfile] = useState<SeekerProfile>(DEMO_PROFILE)
  const [extras, setExtras] = useState<ProfileExtras>(DEMO_EXTRAS)
  const settingsReady = useProfileSettingsHydrated()
  const origin = useSyncExternalStore(subscribeNoop, () => window.location.origin, () => "")

  // Star the same two skills as the Figma screen the first time the preview opens.
  useEffect(() => {
    const store = useProfileSettingsStore.getState()
    if (settingsReady && store.starredSkillIds.length === 0) {
      store.setStarredSkillIds(["negotiation", "field-sales"])
    }
  }, [settingsReady])

  const commit = (next: SeekerProfile) => {
    setProfile(next)
    return next
  }

  const actions: ProfileActions = {
    saveProfile: async (values) => {
      await wait(600)
      return commit({ ...profile, ...values, updated_at: new Date().toISOString() })
    },
    saveSkills: async (skillIds) => {
      await wait(500)
      return commit({ ...profile, skills: DEMO_CATALOG.filter((skill) => skillIds.includes(skill.id)) })
    },
    addSkillsByName: async (names) => {
      await wait(300)
      const additions = DEMO_CATALOG.filter(
        (skill) => names.includes(skill.name_fa) && !profile.skills.some((own) => own.id === skill.id)
      )
      return commit({ ...profile, skills: [...profile.skills, ...additions] })
    },
    uploadResume: async (file, { onProgress, signal }) => {
      for (let step = 1; step <= 20; step += 1) {
        if (signal.aborted) throw new DOMException("Aborted", "AbortError")
        await wait(80)
        onProgress(step / 20)
      }
      return commit({
        ...profile,
        resume: {
          id: crypto.randomUUID(),
          original_filename: file.name,
          size_bytes: file.size,
          uploaded_at: new Date().toISOString(),
        },
      })
    },
    saveExtras: async (next) => {
      await wait(350)
      setExtras(next)
    },
    uploadPhoto: async (file) => {
      await wait(500)
      return URL.createObjectURL(file)
    },
    viewResume: async () => {
      showToast("پیش‌نمایش طراحی", "default", { description: "در نسخه‌ی واقعی فایل رزومه باز می‌شه" })
    },
    downloadResume: async () => {
      showToast("پیش‌نمایش طراحی", "default", { description: "در نسخه‌ی واقعی فایل دانلود می‌شه" })
    },
    logout: async () => {
      showToast("پیش‌نمایش طراحی", "default", { description: "در نسخه‌ی واقعی از حساب خارج می‌شی" })
    },
  }

  if (!settingsReady) return <ProfileSkeleton />

  return (
    <ProfileScreen
      actions={actions}
      extras={extras}
      profile={profile}
      shareUrl={`${origin || "https://jobino.app"}/u/sepehr-saeidi`}
      skillsCatalog={DEMO_CATALOG}
    />
  )
}
