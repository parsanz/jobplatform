"use client"

import { useCallback, useEffect, useState } from "react"

import type { EmploymentType } from "@/lib/validations/job-create"
import { JOB_BASE } from "@/components/job/job-data"
import { showToast } from "@/stores/toast-store"

import { JobsScreen } from "./jobs-screen"
import type { DetailState, ExperienceLevel, JobDetail, JobListing } from "./types"

/* Sample content for the design preview — all companies are fictional. */

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()
const MY_SKILLS = new Set(["فروش حضوری", "مذاکره", "ارتباط با مشتری", "CRM"])

type Seed = {
  id: string
  title: string
  company: string
  location: string
  type: EmploymentType
  hours: number
  salary?: [number, number]
  experience?: ExperienceLevel
  remote?: boolean
  urgent?: boolean
  verified?: boolean
  responsive?: boolean
  applicants?: number
  closed?: boolean
  skills: string[]
}

const SEEDS: Seed[] = [
  {
    id: "j1",
    title: "کارشناس فروش حضوری",
    company: "پوشاک آرین",
    location: "تهران",
    type: "full_time",
    hours: 3,
    salary: [20, 28],
    experience: "junior",
    urgent: true,
    verified: true,
    responsive: true,
    applicants: 34,
    skills: ["فروش حضوری", "مذاکره", "ارتباط با مشتری", "اکسل"],
  },
  {
    id: "j2",
    title: "کارشناس پشتیبانی مشتریان",
    company: "فین‌تک آوا",
    location: "دورکاری",
    type: "full_time",
    hours: 7,
    salary: [18, 24],
    experience: "junior",
    remote: true,
    verified: true,
    responsive: true,
    applicants: 61,
    skills: ["ارتباط با مشتری", "CRM", "پیگیری تلفنی", "حل مسئله"],
  },
  {
    id: "j3",
    title: "برنامه‌نویس فرانت‌اند (React)",
    company: "استودیو پیکسل",
    location: "تهران",
    type: "full_time",
    hours: 20,
    salary: [45, 70],
    experience: "mid",
    remote: true,
    verified: true,
    applicants: 112,
    skills: ["React", "TypeScript", "Tailwind", "Git"],
  },
  {
    id: "j4",
    title: "حسابدار ارشد",
    company: "گروه ماموت",
    location: "تهران",
    type: "full_time",
    hours: 30,
    salary: [30, 40],
    experience: "senior",
    verified: true,
    applicants: 18,
    skills: ["اکسل", "نرم‌افزار سپیدار", "گزارش مالی", "مالیات"],
  },
  {
    id: "j5",
    title: "راننده پایه‌یک توزیع",
    company: "پخش ستاره",
    location: "کرج",
    type: "full_time",
    hours: 12,
    salary: [22, 30],
    experience: "junior",
    urgent: true,
    responsive: true,
    applicants: 9,
    skills: ["گواهینامه پایه یک", "آشنایی با مسیرها"],
  },
  {
    id: "j6",
    title: "فروشنده‌ی پاره‌وقت",
    company: "کتاب‌فروشی شهر",
    location: "اصفهان",
    type: "part_time",
    hours: 2,
    salary: [10, 14],
    experience: "none",
    applicants: 7,
    skills: ["فروش حضوری", "ارتباط با مشتری"],
  },
  {
    id: "j7",
    title: "کارآموز بازاریابی دیجیتال",
    company: "آژانس تبلیغاتی نوآ",
    location: "تهران",
    type: "internship",
    hours: 46,
    experience: "none",
    applicants: 88,
    skills: ["شبکه‌های اجتماعی", "تولید محتوا", "اکسل"],
  },
  {
    id: "j8",
    title: "کارشناس کنترل کیفیت",
    company: "نان‌آوران سحر",
    location: "اصفهان",
    type: "full_time",
    hours: 5,
    salary: [16, 22],
    experience: "junior",
    verified: true,
    applicants: 12,
    skills: ["ISO 9001", "گزارش‌نویسی", "دقت بالا"],
  },
  {
    id: "j9",
    title: "کارشناس ارزیابی خودرو",
    company: "خودروپلاس",
    location: "تهران",
    type: "contract",
    hours: 26,
    salary: [25, 35],
    experience: "mid",
    responsive: true,
    applicants: 21,
    skills: ["کارشناسی خودرو", "مذاکره", "گزارش‌نویسی"],
  },
  {
    id: "j10",
    title: "مدیر فروش منطقه",
    company: "پوشاک آرین",
    location: "شیراز",
    type: "full_time",
    hours: 70,
    salary: [45, 60],
    experience: "senior",
    verified: true,
    applicants: 40,
    skills: ["مدیریت تیم فروش", "مذاکره", "فروش حضوری", "CRM"],
  },
  {
    id: "j11",
    title: "طراح محصول (UI/UX)",
    company: "ابرآمد",
    location: "دورکاری",
    type: "full_time",
    hours: 15,
    salary: [40, 60],
    experience: "mid",
    remote: true,
    verified: true,
    responsive: true,
    applicants: 96,
    skills: ["Figma", "تحقیق کاربر", "طراحی تعامل", "Prototype"],
  },
  {
    id: "j12",
    title: "اپراتور تماس فروش",
    company: "دیجی‌نو",
    location: "تهران",
    type: "part_time",
    hours: 9,
    salary: [12, 16],
    experience: "none",
    urgent: true,
    applicants: 25,
    skills: ["پیگیری تلفنی", "ارتباط با مشتری", "فروش حضوری"],
  },
  {
    id: "j13",
    title: "کارشناس منابع انسانی",
    company: "گروه ماموت",
    location: "مشهد",
    type: "full_time",
    hours: 90,
    experience: "junior",
    applicants: 51,
    skills: ["جذب و استخدام", "اکسل", "قانون کار"],
  },
  {
    id: "j14",
    title: "انباردار",
    company: "پخش ستاره",
    location: "تبریز",
    type: "full_time",
    hours: 33,
    salary: [15, 19],
    experience: "none",
    applicants: 14,
    skills: ["انبارداری", "اکسل"],
  },
  {
    id: "j15",
    title: "کارشناس فروش سازمانی (B2B)",
    company: "فین‌تک آوا",
    location: "تهران",
    type: "full_time",
    hours: 40,
    salary: [35, 50],
    experience: "mid",
    verified: true,
    responsive: true,
    applicants: 29,
    skills: ["فروش سازمانی", "مذاکره", "CRM", "ارائه"],
  },
  {
    id: "j16",
    title: "تکنسین تعمیرات لوازم خانگی",
    company: "خدمات فنی آسا",
    location: "رشت",
    type: "contract",
    hours: 55,
    salary: [18, 26],
    experience: "junior",
    applicants: 6,
    skills: ["تعمیرات برقی", "عیب‌یابی"],
  },
  {
    id: "j17",
    title: "کارشناس سئو و محتوا",
    company: "آژانس تبلیغاتی نوآ",
    location: "دورکاری",
    type: "part_time",
    hours: 120,
    salary: [14, 20],
    experience: "junior",
    remote: true,
    applicants: 73,
    skills: ["سئو", "تولید محتوا", "گوگل آنالیتیکس"],
  },
  {
    id: "j18",
    title: "صندوق‌دار فروشگاه",
    company: "دیجی‌نو",
    location: "کرج",
    type: "part_time",
    hours: 200,
    salary: [11, 13],
    experience: "none",
    closed: true,
    applicants: 140,
    skills: ["ارتباط با مشتری", "دقت بالا"],
  },
]

const LISTINGS: JobListing[] = SEEDS.map((seed) => {
  const matched = seed.skills.filter((skill) => MY_SKILLS.has(skill)).length
  const match = Math.round((matched / seed.skills.length) * 100)
  return {
    id: seed.id,
    title: seed.title,
    company: seed.company,
    location: seed.location,
    employmentType: seed.type,
    publishedAt: hoursAgo(seed.hours),
    salary: seed.salary ? { min: seed.salary[0], max: seed.salary[1] } : undefined,
    remote: seed.remote,
    urgent: seed.urgent,
    verified: seed.verified,
    responsive: seed.responsive,
    experience: seed.experience,
    applicants: seed.applicants,
    closed: seed.closed,
    match: match >= 50 ? match : undefined,
    card: {
      id: seed.id,
      title: seed.title,
      company_name: seed.company,
      location: seed.location,
      employment_type: seed.type,
      published_at: hoursAgo(seed.hours),
      skills: [],
    },
  }
})

const COMPANY_INFO: Record<string, Omit<JobDetail["company"], "name">> = {
  "پوشاک آرین": {
    industry: "خرده‌فروشی پوشاک",
    size: "۲۰۰ تا ۵۰۰ نفر",
    city: "تهران",
    openJobs: 7,
    verified: true,
    about:
      "پوشاک آرین با ۲۴ شعبه در شهرهای بزرگ، یکی از برندهای محبوب پوشاک روزمره‌ست. تیم فروش ما به مشتری‌ها کمک می‌کنه سریع و راحت لباس مناسبشون رو پیدا کنن. محیط کار جوون و پویاست و برای رشد آدم‌های فعال، مسیر ارتقای روشنی داریم.",
  },
  "فین‌تک آوا": {
    industry: "فناوری مالی",
    size: "۵۰ تا ۲۰۰ نفر",
    city: "تهران",
    openJobs: 9,
    verified: true,
    about:
      "فین‌تک آوا ابزار پرداخت و کیف پول دیجیتال برای کسب‌وکارهای کوچیک می‌سازه و هر ماه به بیش از ۴۰ هزار فروشگاه خدمت می‌ده.",
  },
  "استودیو پیکسل": {
    industry: "فناوری",
    size: "۲۰ تا ۵۰ نفر",
    city: "تهران",
    openJobs: 14,
    verified: true,
    about: "استودیو پیکسل اپلیکیشن‌های وب و موبایل برای برندهای بزرگ طراحی و توسعه می‌ده. تمرکزمون روی کیفیت تجربه‌ی کاربره.",
  },
  "گروه ماموت": {
    industry: "تولیدی",
    size: "بیش از ۱۰۰۰ نفر",
    city: "تهران",
    openJobs: 18,
    verified: true,
    about: "هلدینگ صنعتی با ۴۰ سال سابقه در تولید و توزیع مواد غذایی.",
  },
  "پخش ستاره": {
    industry: "حمل‌ونقل و توزیع",
    size: "۲۰۰ تا ۵۰۰ نفر",
    city: "کرج",
    openJobs: 12,
    about: "توزیع سراسری کالاهای مصرفی با ناوگان اختصاصی.",
  },
}

function detailFor(job: JobListing): JobDetail {
  const seed = SEEDS.find((item) => item.id === job.id)!
  const sales = /فروش|فروشنده|تماس/.test(job.title)
  return {
    id: job.id,
    schedule: job.employmentType === "part_time" ? "۴ ساعت در روز، شیفت عصر" : "شنبه تا چهارشنبه، ۸ تا ۱۷",
    description: sales
      ? `دنبال یه ${job.title} خوش‌برخورد و پیگیر می‌گردیم که از گفتگو با آدم‌ها انرژی بگیره. تو این نقش کنار تیم فروش، مشتری‌ها رو راهنمایی می‌کنی و کمک می‌کنی بهترین انتخاب رو داشته باشن.`
      : `برای تکمیل تیممون دنبال یه ${job.title} دقیق و مسئولیت‌پذیر هستیم. اگه دوست داری کارت دیده بشه و تو یه تیم حرفه‌ای رشد کنی، این فرصت برای توئه.`,
    responsibilities: sales
      ? [
          "معرفی محصولات و راهنمایی مشتری‌ها در فروشگاه",
          "پیگیری مشتری‌ها و ثبت اطلاعات در CRM",
          "رسیدن به هدف فروش ماهانه‌ی تیم",
          "گزارش هفتگی از بازخورد مشتری‌ها",
        ]
      : ["انجام وظایف تخصصی این نقش با کیفیت بالا", "همکاری نزدیک با مدیر واحد و هم‌تیمی‌ها", "مستندسازی و گزارش منظم کارها"],
    requirements: [
      seed.experience === "none"
        ? "سابقه لازم نیست؛ آموزش کامل می‌دیم"
        : `حداقل ${seed.experience === "senior" ? "۶" : seed.experience === "mid" ? "۳" : "۱"} سال سابقه‌ی مرتبط`,
      "روابط عمومی خوب و روحیه‌ی کار تیمی",
      ...(sales ? ["آشنایی با اکسل در حد گزارش‌گیری"] : ["دقت و نظم در کار"]),
    ],
    benefits: [
      "بیمه از روز اول",
      "بیمه‌ی تکمیلی",
      "پاداش عملکرد",
      ...(job.remote ? ["کار از خونه"] : ["ناهار"]),
      "دوره‌های آموزشی",
    ],
    skills: seed.skills.map((name) => ({ name, matched: MY_SKILLS.has(name) })),
    company: {
      name: job.company,
      ...(COMPANY_INFO[job.company] ?? {
        industry: "خدمات",
        size: "۱۰ تا ۵۰ نفر",
        city: job.location,
        openJobs: LISTINGS.filter((item) => item.company === job.company).length,
      }),
      verified: job.verified,
    },
  }
}

/** Simulates a short network delay so the loading state is visible. */
function usePreviewDetail(job: JobListing | null): DetailState {
  const [readyId, setReadyId] = useState<string | null>(null)
  useEffect(() => {
    if (!job) return
    const timer = setTimeout(() => setReadyId(job.id), 450)
    return () => clearTimeout(timer)
  }, [job])
  if (!job || readyId !== job.id) return { status: "loading" }
  return { status: "ready", detail: detailFor(job) }
}

export function JobsPreview() {
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState<Set<string>>(new Set(["j5"]))

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700)
    return () => clearTimeout(timer)
  }, [])

  const onApply = useCallback(async (job: JobListing) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setApplied((current) => new Set(current).add(job.id))
    showToast("درخواستت ارسال شد", "success", {
      description: `${job.title} · ${job.company}`,
    })
  }, [])

  return (
    <JobsScreen
      appliedIds={applied}
      canFollowSearch
      capabilities={{ salary: true, experience: true }}
      listings={LISTINGS}
      loading={loading}
      mobileDetailHref={() => JOB_BASE}
      onApply={onApply}
      seeker={{
        signedIn: true,
        loginHref: "/login",
        profileHref: "/preview/profile",
      }}
      useDetail={usePreviewDetail}
    />
  )
}
