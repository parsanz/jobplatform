/**
 * Sample data for the job detail design preview (/preview/job).
 * Every company and person here is fictional.
 */

export const JOB_BASE = "/preview/job"

export type JobSkill = {
  name: string
  has: boolean
  /** Short name for tight copy, e.g. "CRM" */
  short?: string
  /** Why we think so, shown in the match sheet */
  detail?: string
}

export type JobCondition = { title: string; detail: string }

export type JobRequirement = {
  key: "experience" | "education" | "gender" | "military"
  label: string
  value: string
  /** true = the seeker meets it, undefined = no badge (doesn't apply) */
  has?: boolean
}

export type JobBenefit = {
  key: "commission" | "insurance" | "lunch" | "discount" | "training" | "bonus"
  label: string
}

export type SimilarJob = {
  id: string
  title: string
  company: string
  city: string
  salary: string
  match: number
}

export const JOB = {
  id: "453414",
  title: "کارشناس فروش حضوری",
  location: "تهران، ونک",
  posted: "۳ ساعت پیش",
  publishedOn: "۱۸ آذر ۱۴۰۵",
  applicants: 34,
  daysLeft: 12,
  closedAgo: "۳ روز پیش",
  urgent: true,
  company: {
    name: "پوشاک آرین",
    verified: true,
    rating: 4.6,
    reviews: 128,
    industry: "خرده‌فروشی پوشاک",
    size: "۲۰۱ تا ۵۰۰ نفر",
    about: "زنجیره‌ی فروشگاه‌های پوشاک با ۱۸ شعبه در تهران، کرج و شیراز.",
    otherJobs: 6,
    responseDays: 3,
  },
  facts: [
    { label: "حقوق ماهانه", value: "۲۰ تا ۲۸", caption: "میلیون تومان", tone: "green" },
    { label: "نوع همکاری", value: "تمام‌وقت", caption: "حضوری" },
    { label: "سابقه", value: "۱ تا ۳ سال", caption: "فروش" },
  ] as { label: string; value: string; caption: string; tone?: "green" }[],
  description:
    "برای شعبه‌ی ونک دنبال همکاری هستیم که مشتری رو خوب بشناسه، با حوصله راهنمایی کنه و از فروش لذت ببره. کار در تیم ۶ نفره‌ی فروشگاه و با پورسانت ماهانه‌ی شفافه.",
  duties: [
    "مشاوره و راهنمایی مشتری‌ها در انتخاب لباس",
    "رسیدن به هدف فروش ماهانه‌ی شعبه",
    "چیدمان ویترین و مرتب نگه داشتن قفسه‌ها",
    "ثبت سفارش و پیگیری مشتری‌های ثابت",
  ],
  requirements: [
    { key: "experience", label: "سابقه‌ی کار", value: "۱ تا ۳ سال در فروش", has: true },
    { key: "education", label: "تحصیلات", value: "دیپلم به بالا", has: true },
    { key: "gender", label: "جنسیت", value: "فرقی نمی‌کنه" },
    { key: "military", label: "نظام وظیفه", value: "فرقی نمی‌کنه" },
  ] as JobRequirement[],
  schedule: { title: "شنبه تا چهارشنبه، ۹ تا ۱۷", detail: "پنجشنبه‌ها تا ۱۳  •  جمعه تعطیل" },
  address: {
    title: "تهران، ونک، خیابان ملاصدرا",
    detail: "۵ دقیقه پیاده تا مترو شیخ بهایی",
    commute: "حدود ۲۵ دقیقه از خونه‌ت با مترو",
    mapQuery: "ونک، خیابان ملاصدرا، تهران",
  },
  benefits: [
    { key: "commission", label: "پورسانت ماهانه" },
    { key: "insurance", label: "بیمه از روز اول" },
    { key: "lunch", label: "ناهار" },
    { key: "discount", label: "تخفیف خرید" },
    { key: "training", label: "آموزش فروش" },
    { key: "bonus", label: "پاداش مناسبتی" },
  ] as JobBenefit[],
  /** Monthly salary in million toman */
  salary: {
    min: 20,
    max: 28,
    marketMin: 12,
    marketMax: 36,
    median: 24,
    abovePercent: 8,
    note: "ماهانه، به‌علاوه‌ی پورسانت",
    basis: "بر اساس ۲۱۸ آگهی «کارشناس فروش» در تهران در ۳ ماه گذشته",
  },
  skills: [
    { name: "فروش حضوری", has: true, detail: "توی رزومه‌ت: ۲ سال" },
    { name: "مذاکره", has: true },
    { name: "مدیریت مشتری", has: true },
    { name: "کار با CRM", short: "CRM", has: false, detail: "کارفرما «مزیت» زده؛ اجباری نیست" },
  ] as JobSkill[],
  conditions: [
    { title: "سابقه‌ی ۱ تا ۳ سال", detail: "تو ۲ سال سابقه داری" },
    { title: "دیپلم به بالا", detail: "کارشناسی" },
    { title: "فاصله تا محل کار", detail: "حدود ۲۵ دقیقه با مترو" },
  ] as JobCondition[],
}

export const SIMILAR_JOBS: SimilarJob[] = [
  { id: "s1", title: "فروشنده‌ی پوشاک", company: "پوشاک نیلا", city: "تهران", salary: "۱۸ تا ۲۴ میلیون", match: 80 },
  { id: "s2", title: "مشاور فروش", company: "کیف و کفش رهام", city: "تهران", salary: "۲۲ تا ۳۰ میلیون", match: 70 },
  { id: "s3", title: "صندوق‌دار فروشگاه", company: "هایپر نوین", city: "تهران", salary: "۱۶ تا ۲۰ میلیون", match: 65 },
]

export type ResumeOption = { id: string; kind: "file" | "profile"; title: string; meta: string; recommended?: boolean }

export const RESUMES: ResumeOption[] = [
  {
    id: "cv",
    kind: "file",
    title: "Sepehr-Saeidi-CV.pdf",
    meta: "۲۴۰ کیلوبایت  •  ۳ روز پیش",
    recommended: true,
  },
  { id: "profile", kind: "profile", title: "پروفایل جابینو", meta: "۸۵٪ کامل  •  کارفرما لینکش رو می‌بینه" },
]

export const START_OPTIONS = ["همین حالا", "تا ۲ هفته", "تا یک ماه"] as const
export const EXPECTED_SALARY = "۲۵ تا ۳۰ میلیون تومان"

export const COVER_SUGGESTION =
  "سلام، ۲ ساله توی فروش حضوری پوشاک کار می‌کنم و از راهنمایی مشتری و رسیدن به هدف فروش لذت می‌برم. خوشحال می‌شم توی شعبه‌ی ونک کنارتون باشم."

export const JOB_REPORT_REASONS = [
  "آگهی جعلی یا مشکوکه",
  "برای استخدام پول خواستن",
  "اطلاعات آگهی اشتباهه",
  "آگهی تکراریه",
  "مورد دیگه",
] as const

/** Steps of the application, oldest first */
export const APPLICATION_STEPS = ["ارسال", "دیده شد", "بررسی", "مصاحبه"] as const
