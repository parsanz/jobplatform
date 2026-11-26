"use client"

import { useState } from "react"

import type { ProfileStrength } from "@/components/seeker/profile/profile-strength"
import type { EmploymentType } from "@/lib/validations/job-create"
import { showToast } from "@/stores/toast-store"

import { HOME_CATEGORIES } from "./home-data"
import { HomeScreen } from "./home-screen"
import type { HomeCompany, HomeJob, HomeNotification, SalaryInsight } from "./types"

/* Sample content for the design preview (fictional companies). */

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

function demoJob(
  id: string,
  title: string,
  company: string,
  location: string,
  employmentType: EmploymentType,
  minutes: number,
  extra: Partial<HomeJob> = {}
): HomeJob {
  return {
    id,
    title,
    company,
    location,
    employmentType,
    publishedAt: minutesAgo(minutes),
    verified: true,
    card: {
      id,
      title,
      company_name: company,
      location,
      employment_type: employmentType,
      published_at: minutesAgo(minutes),
      skills: [],
    },
    ...extra,
  }
}

const RECOMMENDED: HomeJob[] = [
  demoJob("r1", "کارشناس فروش حضوری", "پوشاک آرین", "تهران، ونک", "full_time", 300, { match: 94, salary: "۲۰ تا ۲۸ میلیون" }),
  demoJob("r2", "کارشناس پشتیبانی مشتریان", "فین‌تک آوا", "تهران", "full_time", 600, {
    match: 88,
    salary: "۱۸ تا ۲۴ میلیون",
    remote: true,
  }),
  demoJob("r3", "راننده پایه‌یک توزیع", "پخش ستاره", "تهران", "full_time", 900, { match: 81, salary: "۲۲ تا ۳۰ میلیون" }),
  demoJob("r4", "فروشنده‌ی پاره‌وقت", "کتاب‌فروشی شهر", "کرج", "part_time", 50, { match: 76, salary: "۱۰ تا ۱۴ میلیون" }),
  demoJob("r5", "کارآموز بازاریابی", "آژانس تبلیغاتی نوآ", "تهران", "internship", 1500, { match: 72 }),
]

const RECENT: HomeJob[] = [
  demoJob("n1", "کارشناس کنترل کیفیت", "نان‌آوران سحر", "تهران", "full_time", 10),
  demoJob("n2", "حسابدار ارشد", "گروه ماموت", "تهران", "full_time", 35),
  demoJob("n3", "کارشناس ارزیابی خودرو", "خودروپلاس", "تهران", "contract", 60),
  demoJob("n4", "برنامه‌نویس فرانت‌اند", "استودیو پیکسل", "دورکاری", "full_time", 180, { remote: true }),
  demoJob("n5", "دستیار فروش پاره‌وقت", "فروشگاه دیجی‌نو", "اصفهان", "part_time", 240),
]

const NOTIFICATIONS: HomeNotification[] = [
  {
    id: "a1",
    title: "دعوت به مصاحبه",
    body: "کارشناس فروش حضوری · پوشاک آرین · شنبه ساعت ۱۰:۳۰",
    at: minutesAgo(90),
    tone: "green",
  },
  { id: "a2", title: "کارفرما درخواستت رو دید", body: "کارشناس پشتیبانی مشتریان · فین‌تک آوا", at: minutesAgo(400), tone: "blue" },
  { id: "a3", title: "درخواستت ارسال شد", body: "راننده پایه‌یک توزیع · پخش ستاره", at: minutesAgo(2000), tone: "gray" },
]

const SALARY: SalaryInsight = {
  roles: [
    { id: "sales", label: "کارشناس فروش · تهران", average: 24, min: 15, max: 40, bars: [16, 28, 44, 62, 84, 66, 46, 30, 18] },
    { id: "accounting", label: "حسابدار · تهران", average: 28, min: 18, max: 45, bars: [12, 22, 38, 56, 70, 84, 52, 30, 14] },
    { id: "frontend", label: "برنامه‌نویس فرانت‌اند · تهران", average: 45, min: 25, max: 80, bars: [10, 20, 36, 58, 72, 84, 64, 40, 22] },
  ],
}

const COMPANIES: HomeCompany[] = [
  { id: "c1", name: "استودیو پیکسل", industry: "فناوری", city: "تهران", openJobs: 14, accent: "#7b61ff", tagline: "طراحی و توسعه‌ی اپلیکیشن برای برندهای بزرگ", verified: true },
  { id: "c2", name: "فین‌تک آوا", industry: "مالی", city: "تهران", openJobs: 9, accent: "#13a8c9", tagline: "پرداخت و کیف پول دیجیتال برای کسب‌وکارهای کوچیک", verified: true },
  { id: "c3", name: "پوشاک آرین", industry: "خرده‌فروشی", city: "تهران", openJobs: 7, accent: "#ff8a3d", tagline: "۲۴ شعبه‌ی فروش پوشاک در سراسر کشور", verified: true },
  { id: "c4", name: "پخش ستاره", industry: "حمل‌ونقل", city: "کرج", openJobs: 12, accent: "#2fb380", tagline: "توزیع سراسری کالاهای مصرفی" },
  { id: "c5", name: "گروه ماموت", industry: "تولیدی", city: "تهران", openJobs: 18, accent: "#4f7cff", tagline: "هلدینگ صنعتی با ۴۰ سال سابقه", verified: true },
  { id: "c6", name: "نان‌آوران سحر", industry: "تولیدی", city: "اصفهان", openJobs: 5, accent: "#e5598c", tagline: "تولید نان و شیرینی صنعتی" },
  { id: "c7", name: "دیجی‌نو", industry: "خرده‌فروشی", city: "تهران", openJobs: 11, accent: "#5b6cff", tagline: "فروشگاه آنلاین لوازم دیجیتال" },
  { id: "c8", name: "ابرآمد", industry: "فناوری", city: "دورکاری", openJobs: 6, accent: "#14b8a6", tagline: "زیرساخت ابری برای استارتاپ‌ها" },
].map((company) => ({ ...company, href: "/preview/home" }))

const STRENGTH: ProfileStrength = {
  percent: 70,
  remaining: 3,
  tasks: [
    { id: "photo", label: "سابقه‌ی کار رو اضافه کن", doneLabel: "", gain: 10, done: false },
    { id: "skills", label: "افزودن ۲ مهارت دیگه", doneLabel: "", gain: 10, done: false },
    { id: "email", label: "تأیید ایمیل", doneLabel: "", gain: 10, done: false },
  ],
}

/** Interactive home with sample data — no backend needed. */
export function HomePreview() {
  const [applied, setApplied] = useState<Set<string>>(new Set(["r3"]))

  return (
    <HomeScreen
      appliedJobIds={applied}
      applications={{
        sent: 8 + applied.size - 1,
        reviewed: 5,
        accepted: 2,
        highlight: {
          title: "دعوت به مصاحبه",
          subtitle: "کارشناس فروش حضوری · شنبه ساعت ۱۰:۳۰",
          company: "پوشاک آرین",
          tone: "green",
          href: "/preview/home",
        },
      }}
      canFollowCompanies
      companies={COMPANIES}
      categories={HOME_CATEGORIES.map((category, index) => ({ ...category, count: [2180, 1640, 980, 1120][index] }))}
      defaultLocation="تهران"
      firstName="سپهر"
      notifications={NOTIFICATIONS}
      onQuickApply={async (job) => {
        await new Promise((resolve) => setTimeout(resolve, 900))
        setApplied((current) => new Set(current).add(job.id))
        showToast("درخواستت ارسال شد", "success", { description: `${job.title} · ${job.company}` })
      }}
      recent={RECENT}
      recommended={RECOMMENDED}
      salary={SALARY}
      strength={STRENGTH}
    />
  )
}
