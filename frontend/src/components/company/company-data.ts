/**
 * Sample data for the company page design preview.
 * The company and every other brand here are fictional (no real logos or names).
 */

export type CompanyJob = {
  id: string
  title: string
  city: string
  area: string
  type: string
  /** Monthly salary range in million toman */
  salary: [number, number]
  posted: string
  match?: boolean
  urgent?: boolean
  noExperience?: boolean
  remote?: boolean
  applied?: boolean
  /** Shown with similar-company jobs */
  company?: string
}

export type CompanyReview = {
  id: string
  role: string
  relation: "current" | "former" | "intern"
  years: string
  department: string
  rating: number
  title: string
  pros: string
  cons: string
  helpful: number
  date: string
}

export type InterviewOutcome = "offer" | "rejected" | "no-answer"

export type CompanyInterview = {
  id: string
  role: string
  date: string
  outcome: InterviewOutcome
  /** 1–5 */
  difficulty: number
  duration: string
  tags: string[]
  text: string
  helpful: number
  steps: { title: string; meta: string }[]
  questions: string[]
  tip?: string
}

export const COMPANY = {
  id: "arvin",
  name: "گروه آروین",
  shortName: "آروین",
  slug: "arvin",
  tagline: "تولیدکننده‌ی تجهیزات صنعتی، سرمایشی و انرژی",
  industry: "تولیدی و صنعتی",
  city: "تهران",
  verified: true,
  size: "۱۰۰۱ تا ۵۰۰۰ نفر",
  sizeShort: "۱۰۰۰+",
  responseRate: 92,
  rating: 4.8,
  reviewCount: 312,
  founded: "۱۳۵۲",
  ownership: "خصوصی",
  headquarters: "تهران، ونک",
  website: "arvingp.ir",
  recommend: 87,
  about:
    "گروه آروین مجموعه‌ای از شرکت‌های تولیدی در حوزه‌ی تجهیزات سرمایشی، گرمایشی، برق و انرژیه. تیم‌هاش از خط تولید و تعمیرات تا فروش، مهندسی و فناوری اطلاعات گسترده‌ان.",
  aboutMore:
    "بیش از پنجاه ساله که محصولاتش توی خونه‌ها و کارخونه‌ها کار می‌کنه. سه کارخونه، یک مرکز تحقیق و توسعه و شبکه‌ای از نمایندگی‌های فروش و خدمات داره و هر سال برای جذب نیروی تازه‌نفس، دوره‌ی کارآموزی برگزار می‌کنه.",
  updatedAt: "آذر ۱۴۰۵",
}

export const COMPANY_JOBS: CompanyJob[] = [
  {
    id: "j1",
    title: "مهندس طراحی مکانیک",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [40, 60],
    posted: "۲ روز پیش",
    match: true,
  },
  {
    id: "j2",
    title: "کارشناس فروش سازمانی",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [30, 45],
    posted: "امروز",
    match: true,
    urgent: true,
  },
  {
    id: "j3",
    title: "تکنسین برق صنعتی",
    city: "کرج",
    area: "کرج، سیمین‌دشت",
    type: "تمام‌وقت",
    salary: [22, 30],
    posted: "۵ روز پیش",
    noExperience: true,
  },
  {
    id: "j4",
    title: "اپراتور خط تولید",
    city: "کرج",
    area: "کرج، سیمین‌دشت",
    type: "شیفتی",
    salary: [18, 24],
    posted: "۳ روز پیش",
    noExperience: true,
    applied: true,
  },
  {
    id: "j5",
    title: "کارشناس کنترل کیفیت",
    city: "کرج",
    area: "کرج، سیمین‌دشت",
    type: "تمام‌وقت",
    salary: [25, 34],
    posted: "۴ روز پیش",
  },
  {
    id: "j6",
    title: "حسابدار ارشد",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [35, 48],
    posted: "۱ هفته پیش",
  },
  {
    id: "j7",
    title: "کارشناس منابع انسانی",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [28, 38],
    posted: "۱ هفته پیش",
  },
  {
    id: "j8",
    title: "برنامه‌نویس بک‌اند",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [45, 70],
    posted: "۲ هفته پیش",
  },
  {
    id: "j9",
    title: "کارشناس خدمات پس از فروش",
    city: "اصفهان",
    area: "اصفهان",
    type: "تمام‌وقت",
    salary: [20, 28],
    posted: "۲ هفته پیش",
  },
  {
    id: "j10",
    title: "کارشناس زنجیره‌ی تأمین",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [32, 44],
    posted: "۲ هفته پیش",
  },
  {
    id: "j11",
    title: "طراح گرافیک",
    city: "تهران",
    area: "تهران، ونک",
    type: "پاره‌وقت",
    salary: [15, 22],
    posted: "۳ هفته پیش",
  },
  {
    id: "j12",
    title: "کارشناس ایمنی و بهداشت",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [26, 36],
    posted: "۳ هفته پیش",
  },
]

export const PAST_JOBS: CompanyJob[] = [
  {
    id: "p1",
    title: "مهندس طراحی مکانیک",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [40, 60],
    posted: "مهر ۱۴۰۵",
  },
  {
    id: "p2",
    title: "کارشناس فروش سازمانی",
    city: "تهران",
    area: "تهران، ونک",
    type: "تمام‌وقت",
    salary: [30, 45],
    posted: "شهریور ۱۴۰۵",
  },
  {
    id: "p3",
    title: "تکنسین برق صنعتی",
    city: "کرج",
    area: "کرج، سیمین‌دشت",
    type: "تمام‌وقت",
    salary: [22, 30],
    posted: "مرداد ۱۴۰۵",
  },
]
export const PAST_JOBS_COUNT = 23

/** Remote jobs at similar companies, for the "no remote jobs here" state. */
export const SIMILAR_REMOTE_JOBS: CompanyJob[] = [
  {
    id: "r1",
    title: "کارشناس پشتیبانی آنلاین",
    city: "دورکاری",
    area: "دورکاری",
    type: "دورکاری",
    salary: [20, 28],
    posted: "دیروز",
    company: "خودروپلاس",
    remote: true,
  },
  {
    id: "r2",
    title: "طراح محصول",
    city: "دورکاری",
    area: "دورکاری",
    type: "دورکاری",
    salary: [45, 65],
    posted: "۲ روز پیش",
    company: "رایان‌پی",
    remote: true,
  },
]

export const BENEFITS = [
  { key: "insurance", label: "بیمه‌ی تکمیلی" },
  { key: "lunch", label: "ناهار" },
  { key: "shuttle", label: "سرویس رفت‌وآمد" },
  { key: "loan", label: "وام کارکنان" },
  { key: "bonus", label: "پاداش عملکرد" },
  { key: "training", label: "دوره‌های آموزشی" },
] as const

export const RATING_CATEGORIES = [
  { key: "pay", label: "حقوق و مزایا", value: 4.3 },
  { key: "workplace", label: "فضای کاری", value: 4.7 },
  { key: "growth", label: "رشد شغلی", value: 4.0 },
  { key: "management", label: "مدیریت", value: 4.4 },
  { key: "balance", label: "تعادل کار و زندگی", value: 3.8 },
] as const

export const REVIEWS: CompanyReview[] = [
  {
    id: "rv1",
    role: "کارشناس فروش",
    relation: "current",
    years: "۳ سال",
    department: "sales",
    rating: 5,
    title: "تیم حرفه‌ای و آموزش واقعی از روز اول",
    pros: "پورسانت شفاف، سرویس رفت‌وآمد و دوره‌های آموزشی منظم",
    cons: "فشار کاری آخر فصل زیاده",
    helpful: 12,
    date: "آبان ۱۴۰۵",
  },
  {
    id: "rv2",
    role: "تکنسین تولید",
    relation: "former",
    years: "۲ سال",
    department: "production",
    rating: 4,
    title: "جای خوبی برای یاد گرفتن کار صنعتی",
    pros: "بیمه‌ی تکمیلی و ناهار خوب، ایمنی کارخانه جدیه",
    cons: "شیفت‌های چرخشی و فاصله‌ی کارخانه از شهر",
    helpful: 7,
    date: "مهر ۱۴۰۵",
  },
  {
    id: "rv3",
    role: "کارشناس فروش سازمانی",
    relation: "current",
    years: "۱ سال",
    department: "sales",
    rating: 5,
    title: "مدیر مستقیم پشتیبانه و راه رشد بازه",
    pros: "جلسه‌های هفتگی بازخورد، تارگت‌های منطقی و تیم صمیمی",
    cons: "سیستم‌های داخلی قدیمی‌ان و گزارش‌گیری وقت‌گیره",
    helpful: 5,
    date: "شهریور ۱۴۰۵",
  },
  {
    id: "rv4",
    role: "مهندس کیفیت",
    relation: "former",
    years: "۴ سال",
    department: "production",
    rating: 3,
    title: "ثبات شغلی خوب ولی رشد حقوق کند",
    pros: "پرداخت به‌موقع، همکارهای باتجربه و محیط امن",
    cons: "افزایش حقوق سالانه کمتر از تورمه",
    helpful: 19,
    date: "مرداد ۱۴۰۵",
  },
]

export const REVIEW_DEPARTMENTS = [
  { value: "sales", label: "واحد فروش", count: 48 },
  { value: "production", label: "تولید", count: 96 },
  { value: "engineering", label: "مهندسی", count: 54 },
] as const

export const INTERVIEW_STATS = {
  difficulty: "متوسط",
  difficultyScore: 3,
  duration: "۲ هفته",
  positive: 78,
  total: 96,
  offers: 42,
  rejected: 54,
}

export const HIRING_STEPS = [
  { title: "ارسال رزومه", meta: "همین‌جا در جابینو" },
  { title: "تماس منابع انسانی", meta: "معمولاً ظرف ۳ روز" },
  { title: "آزمون یا مصاحبه‌ی فنی", meta: "حضوری، حدود ۱ ساعت" },
  { title: "مصاحبه با مدیر واحد", meta: "گفت‌وگو درباره‌ی نقش و حقوق" },
  { title: "پیشنهاد همکاری", meta: "پیشنهاد کتبی و شروع کار" },
]

export const INTERVIEWS: CompanyInterview[] = [
  {
    id: "iv1",
    role: "کارشناس فروش",
    date: "آذر ۱۴۰۵",
    outcome: "offer",
    difficulty: 3,
    duration: "۲ هفته",
    tags: ["تماس تلفنی", "مصاحبه‌ی حضوری", "مصاحبه با مدیر"],
    text: "مصاحبه‌ی اول حدود ۴۵ دقیقه بود و بیشتر درباره‌ی سابقه‌ی فروشم پرسیدن. محیط آروم و محترمانه بود.",
    helpful: 24,
    steps: [
      { title: "تماس تلفنی منابع انسانی", meta: "۲ روز بعد از ارسال رزومه • ۱۰ دقیقه" },
      { title: "مصاحبه‌ی حضوری", meta: "دفتر ونک • ۴۵ دقیقه" },
      { title: "مصاحبه با مدیر فروش", meta: "یک هفته بعد • ۳۰ دقیقه" },
    ],
    questions: [
      "یه موقعیتی رو تعریف کن که مشتری ناراضی رو به خرید برگردوندی.",
      "هدف فروش ماهانه‌ت در کار قبلی چقدر بود و بهش رسیدی؟",
      "چرا می‌خوای وارد صنعت تجهیزات صنعتی بشی؟",
    ],
    tip: "قبل از مصاحبه محصولات اصلی‌شون رو بشناس؛ مدیر فروش دقیقاً از همین‌ها سؤال پرسید.",
  },
  {
    id: "iv2",
    role: "تکنسین برق صنعتی",
    date: "آبان ۱۴۰۵",
    outcome: "rejected",
    difficulty: 4,
    duration: "۱۰ روز",
    tags: ["آزمون عملی", "مصاحبه‌ی فنی"],
    text: "آزمون عملی روی تابلو برق بود و سخت‌گیر بودن. بعد از مصاحبه‌ی فنی خبر دادن که با سابقه‌ی بیشتری می‌خوان.",
    helpful: 9,
    steps: [
      { title: "آزمون عملی", meta: "کارخانه‌ی کرج • ۲ ساعت" },
      { title: "مصاحبه‌ی فنی", meta: "همون روز • ۴۰ دقیقه" },
    ],
    questions: ["فرق کنتاکتور و رله چیه و کجا از کدوم استفاده می‌کنی؟", "اگه موتور سه‌فاز داغ کنه، اول چی رو چک می‌کنی؟"],
  },
  {
    id: "iv3",
    role: "کارشناس منابع انسانی",
    date: "مهر ۱۴۰۵",
    outcome: "no-answer",
    difficulty: 2,
    duration: "۳ هفته",
    tags: ["تماس تلفنی", "مصاحبه‌ی حضوری"],
    text: "دو مرحله مصاحبه رفتم و گفتن تا آخر هفته خبر می‌دن، ولی دیگه جوابی ندادن. خود مصاحبه‌ها خوب و دوستانه بود.",
    helpful: 6,
    steps: [
      { title: "تماس تلفنی", meta: "۵ روز بعد از ارسال رزومه • ۱۵ دقیقه" },
      { title: "مصاحبه‌ی حضوری", meta: "دفتر ونک • ۶۰ دقیقه" },
    ],
    questions: ["یه تجربه از حل اختلاف بین دو همکار تعریف کن."],
  },
]

export const ASKED_QUESTION = {
  text: "یه موقعیتی رو تعریف کن که مشتری ناراضی رو به خرید برگردوندی.",
  meta: ["کارشناس فروش", "آذر ۱۴۰۵", "پیشنهاد کار گرفت"],
}

export const SALARIES = [
  { role: "مهندس طراحی مکانیک", range: [40, 60] as const, market: "۱۲٪ بالاتر از بازار", above: true },
  { role: "کارشناس فروش", range: [30, 45] as const, market: "۸٪ بالاتر از بازار", above: true },
  { role: "تکنسین برق صنعتی", range: [22, 30] as const, market: "هم‌سطح بازار", above: false },
  { role: "اپراتور تولید", range: [18, 24] as const, market: "هم‌سطح بازار", above: false },
]
export const SALARY_SCALE_MAX = 60
export const SALARY_REPORTS = 84

export const LOCATIONS = [
  { title: "دفتر مرکزی", address: "تهران، ونک", jobs: 8 },
  { title: "کارخانه", address: "کرج، شهرک صنعتی سیمین‌دشت", jobs: 3 },
  { title: "مرکز خدمات پس از فروش", address: "اصفهان", jobs: 1 },
]

export const SIMILAR_COMPANIES = [
  { id: "s1", name: "پوشاک آرین", industry: "خرده‌فروشی", rating: 4.4, jobs: 34 },
  { id: "s2", name: "خودروپلاس", industry: "خودرو و خدمات آنلاین", rating: 4.4, jobs: 43 },
  { id: "s3", name: "صنایع گلنار", industry: "صنایع غذایی", rating: 4.2, jobs: 18 },
  { id: "s4", name: "فولاد البرز نو", industry: "تولیدی و صنعتی", rating: 4.1, jobs: 22 },
]
