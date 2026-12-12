/* Sample content for the «درخواست‌ها» design preview (fictional companies, nothing is sent anywhere). */

export const APPLICATIONS_BASE = "/preview/applications"
export const APPLICATION_BASE = "/preview/application"
export const PICKS_BASE = "/preview/picks"

export type Brand = { name: string; letter: string; color: string }

export type ActiveApplication = {
  id: string
  title: string
  brand: Brand
  place: string
  time: string
  /** 1 sent • 2 seen • 3 reviewing • 4 interview • 5 result */
  stage: 1 | 2 | 3 | 4 | 5
  status: string
  hint?: string
}

export type ArchivedApplication = {
  id: string
  title: string
  brand: Brand
  date: string
  outcome: "rejected" | "closed" | "withdrawn"
  hint?: string
}

export const BRANDS = {
  arian: { name: "پوشاک آرین", letter: "پ", color: "#ff6b4a" },
  nila: { name: "پوشاک نیلا", letter: "ن", color: "#5856d6" },
  novin: { name: "فروشگاه نوین", letter: "ف", color: "#2fb380" },
  arvin: { name: "گروه آروین", letter: "آ", color: "#2f6bff" },
  raham: { name: "کیف و کفش رهام", letter: "ر", color: "#b7791f" },
  digino: { name: "دیجی‌نو", letter: "د", color: "#0a84ff" },
  alborz: { name: "گروه البرز", letter: "ا", color: "#4b5b70" },
  setareShop: { name: "فروشگاه ستاره", letter: "س", color: "#ff8a3d" },
  ava: { name: "آوا", letter: "آ", color: "#30b0c7" },
  setare: { name: "ستاره", letter: "س", color: "#ff8a3d" },
  golnar: { name: "گلنار", letter: "گ", color: "#e5484d" },
  mahan: { name: "ماهان", letter: "م", color: "#1f3a5f" },
} satisfies Record<string, Brand>

export const STAGE_LABELS = ["ارسال", "دیده شد", "بررسی", "مصاحبه", "نتیجه"] as const

export const ACTIVE_APPLICATIONS: ActiveApplication[] = [
  {
    id: "arian",
    title: "کارشناس فروش حضوری",
    brand: BRANDS.arian,
    place: "تهران، ونک",
    time: "۴ روز پیش",
    stage: 3,
    status: "در حال بررسی",
    hint: "معمولاً تا ۳ روز دیگه جواب می‌دن",
  },
  {
    id: "nila",
    title: "فروشنده‌ی پوشاک",
    brand: BRANDS.nila,
    place: "تهران، تجریش",
    time: "دیروز",
    stage: 2,
    status: "رزومه‌ت دیده شد",
    hint: "دو بار پروفایلت رو باز کردن",
  },
  {
    id: "novin",
    title: "سرپرست فروشگاه",
    brand: BRANDS.novin,
    place: "کرج",
    time: "۶ روز پیش",
    stage: 3,
    status: "در حال بررسی",
  },
  {
    id: "arvin",
    title: "کارشناس فروش تلفنی",
    brand: BRANDS.arvin,
    place: "دورکاری",
    time: "امروز ۱۰:۴۲",
    stage: 1,
    status: "ارسال شد",
    hint: "معمولاً ۴ روزه رزومه‌ها رو می‌بینن",
  },
]

export const ARCHIVED_APPLICATIONS: ArchivedApplication[] = [
  {
    id: "digino",
    title: "کارشناس CRM",
    brand: BRANDS.digino,
    date: "۱۰ آذر",
    outcome: "rejected",
    hint: "ببین چی می‌تونست بهتر باشه",
  },
  { id: "alborz", title: "نماینده‌ی فروش", brand: BRANDS.alborz, date: "۲ آذر", outcome: "closed" },
  { id: "setare-shop", title: "فروشنده‌ی فروشگاه", brand: BRANDS.setareShop, date: "۲۸ آبان", outcome: "withdrawn" },
]

export const OUTCOME_LABEL: Record<ArchivedApplication["outcome"], string> = {
  rejected: "انتخاب نشدی",
  closed: "آگهی بسته شد",
  withdrawn: "پس گرفتی",
}

export const INVITE = {
  id: "raham",
  title: "مشاور فروش",
  brand: BRANDS.raham,
  place: "تهران، ونک",
  meta: ["تهران، ونک", "تمام‌وقت", "۱۸ تا ۲۴ میلیون"],
  match: 81,
  sentAt: "دیروز ساعت ۱۶:۰۵",
  date: "شنبه ۲۲ آذر ۱۴۰۵",
  shortDate: "شنبه ۲۲ آذر",
  time: "۱۰:۳۰",
  timeRange: "۱۰:۳۰ تا ۱۱:۱۵",
  duration: "۴۵ دقیقه",
  address: "تهران، ونک، خیابان ملاصدرا، پلاک ۱۲",
  shortAddress: "تهران، ونک، خیابان ملاصدرا",
  interviewer: "مریم احمدی",
  interviewerRole: "مدیر فروشگاه",
  note: "«لطفاً نمونه‌ای از فروش‌های موفقت رو همراه داشته باش.»",
  deadline: "تا دوشنبه ۲۴ آذر وقت داری جواب بدی",
  shortDeadline: "تا دوشنبه ۲۴ آذر جواب بده",
  questions: [
    "یه مشتری مردد رو چطور به خرید می‌رسونی؟",
    "بهترین فروشت تا حالا چی بوده و چطور انجامش دادی؟",
    "با مشتری ناراضی چطور برخورد می‌کنی؟",
    "چرا می‌خوای توی فروشگاه ما کار کنی؟",
    "انتظار حقوقیت چقدره و چرا؟",
  ],
  tip: "این فروشگاه روی تجربه‌ی مشتری خیلی حساسه؛ از خاطره‌های واقعیت با مشتری‌هات بگو.",
} as const

export const RESCHEDULE_DAYS = [
  { id: "sun", label: "یکشنبه ۲۳" },
  { id: "mon", label: "دوشنبه ۲۴" },
  { id: "tue", label: "سه‌شنبه ۲۵" },
] as const

export const RESCHEDULE_SLOTS = ["۹:۳۰", "۱۰:۳۰", "۱۱:۳۰", "۱۴:۰۰", "۱۵:۳۰", "۱۷:۰۰"] as const

export const REVIEW = {
  id: "arian",
  title: "کارشناس فروش حضوری",
  brand: BRANDS.arian,
  match: 75,
  meta: ["تهران، ونک", "تمام‌وقت", "۲۰ تا ۲۸ میلیون"],
  lastChange: "امروز ۰۹:۱۵",
  sentOn: "۱۷ آذر",
  timeline: [
    { title: "ارسال شد", detail: "۱۷ آذر • ۱۰:۴۲", state: "done" },
    { title: "کارفرما رزومه‌ت رو دید", detail: "۱۸ آذر • دو بار بازش کرده", state: "done" },
    { title: "در حال بررسی", detail: "از امروز ۰۹:۱۵ • معمولاً تا ۳ روز طول می‌کشه", state: "current" },
    { title: "دعوت به مصاحبه", detail: "اگه انتخاب بشی، همین‌جا خبرت می‌کنیم", state: "todo" },
    { title: "نتیجه", state: "todo" },
  ] as { title: string; detail?: string; state: "done" | "current" | "todo" }[],
  followUp:
    "سلام، وقت بخیر. سپهر سعیدی هستم؛ ۱۷ آذر برای موقعیت «کارشناس فروش حضوری» رزومه فرستادم. سه سال سابقه‌ی فروش حضوری پوشاک دارم و خیلی دوست دارم بیشتر درباره‌ی این فرصت صحبت کنیم. هر زمان براتون مناسب بود، خوشحال می‌شم خبرم کنید. ممنونم.",
  followUpFormal:
    "با سلام و احترام. سپهر سعیدی هستم و در تاریخ ۱۷ آذر برای موقعیت «کارشناس فروش حضوری» رزومه ارسال کرده‌ام. با توجه به سه سال سابقه‌ی فروش حضوری در حوزه‌ی پوشاک، علاقه‌مندم در صورت امکان درباره‌ی این موقعیت گفتگو کنیم. پیشاپیش از توجه شما سپاسگزارم.",
  followUpShort:
    "سلام، سپهر سعیدی هستم. ۱۷ آذر برای «کارشناس فروش حضوری» رزومه فرستادم و خیلی دوست دارم درباره‌اش صحبت کنیم. ممنونم.",
}

export const OFFER = {
  title: "کارشناس فروش حضوری",
  brand: BRANDS.arian,
  place: "تهران، ونک",
  rows: [
    { label: "حقوق ماهانه", value: "۲۶ میلیون تومان" },
    { label: "نوع همکاری", value: "تمام‌وقت • حضوری" },
    { label: "شروع کار", value: "۱ دی ۱۴۰۵" },
    { label: "مزایا", value: "بیمه از روز اول، پورسانت" },
    { label: "مهلت جواب", value: "تا سه‌شنبه ۲۵ آذر", warn: true },
  ],
}

export const REJECTED = {
  id: "digino",
  title: "کارشناس CRM",
  brand: BRANDS.digino,
  meta: ["تهران، سعادت‌آباد", "تمام‌وقت"],
  date: "۱۰ آذر",
}

export type SimpleJob = { id: string; title: string; brand: Brand; place: string; salary: string; match: number }

export const SIMILAR: SimpleJob[] = [
  { id: "p2", title: "مشاور فروش حضوری", brand: BRANDS.setare, place: "تهران", salary: "۲۰ تا ۲۶ میلیون", match: 83 },
  { id: "p1", title: "کارشناس فروش سازمانی", brand: BRANDS.ava, place: "تهران", salary: "۲۲ تا ۳۰ میلیون", match: 87 },
  { id: "p3", title: "سرپرست فروش فروشگاه", brand: BRANDS.golnar, place: "کرج", salary: "۲۴ تا ۳۲ میلیون", match: 79 },
]
