import { BRANDS, type Brand } from "@/components/seeker/applications/applications-data"

export type Pick = {
  id: string
  title: string
  brand: Brand
  place: string
  time: string
  salary: string
  match: number
  reasons: { kind: "ok" | "add"; text: string }[]
  /** Employer questions; one may still need the seeker's answer */
  questions: number
  needsAnswer?: boolean
}

export const PICKS: Pick[] = [
  {
    id: "ava",
    title: "کارشناس فروش سازمانی",
    brand: BRANDS.ava,
    place: "تهران، جردن",
    time: "۲ ساعت پیش",
    salary: "۲۲ تا ۳۰ میلیون",
    match: 87,
    reasons: [
      { kind: "ok", text: "سه سال فروش حضوری داری؛ دقیقاً همون سابقه‌ای که خواستن" },
      { kind: "ok", text: "حدود ۲۰ دقیقه تا خونه‌ت فاصله داره" },
      { kind: "add", text: "«فروش سازمانی» توی رزومه‌ت نیست؛ توی پیام از مشتری‌های عمده‌ت می‌گیم" },
    ],
    questions: 2,
  },
  {
    id: "setare",
    title: "مشاور فروش حضوری",
    brand: BRANDS.setare,
    place: "تهران، تجریش",
    time: "۵ ساعت پیش",
    salary: "۲۰ تا ۲۶ میلیون",
    match: 83,
    reasons: [
      { kind: "ok", text: "مذاکره و مدیریت مشتری، دو تا از مهارت‌های اصلیته" },
      { kind: "ok", text: "حقوقش از حداقلی که خواستی بیشتره" },
    ],
    questions: 2,
    needsAnswer: true,
  },
  {
    id: "golnar",
    title: "سرپرست فروش فروشگاه",
    brand: BRANDS.golnar,
    place: "کرج، گوهردشت",
    time: "دیروز",
    salary: "۲۴ تا ۳۲ میلیون",
    match: 79,
    reasons: [
      { kind: "ok", text: "تجربه‌ی سرپرستی شیفت توی فروشگاه قبلیت به کارشون میاد" },
      { kind: "add", text: "یه سال سابقه‌ی سرپرستی بیشتر خواستن؛ توی پیام از مسئولیت‌هات می‌گیم" },
    ],
    questions: 1,
  },
  {
    id: "mahan",
    title: "کارشناس فروش تلفنی",
    brand: BRANDS.mahan,
    place: "دورکاری",
    time: "دیروز",
    salary: "۱۸ تا ۲۲ میلیون",
    match: 74,
    reasons: [
      { kind: "ok", text: "دورکاریه و رفت‌وآمد نداره" },
      { kind: "add", text: "حقوقش کمی پایین‌تر از حداقلیه که گذاشتی" },
    ],
    questions: 0,
  },
]

export const DISMISS_REASONS = [
  "حقوقش کمه",
  "مسیرش دوره",
  "سابقه‌ی بیشتری می‌خواد",
  "نوع همکاری",
  "این صنعت رو نمی‌خوام",
  "دلیل دیگه",
] as const

export const START_OPTIONS = [
  { value: "now", label: "همین حالا" },
  { value: "two-weeks", label: "تا ۲ هفته" },
  { value: "month", label: "تا یک ماه" },
] as const

export function messageFor(pick: Pick) {
  return `سلام، وقت بخیر. سپهر سعیدی هستم و برای موقعیت «${pick.title}» درخواست می‌دم. سه سال سابقه‌ی فروش حضوری پوشاک دارم و با مشتری‌های عمده هم کار کرده‌م. خوشحال می‌شم درباره‌ی همکاری صحبت کنیم.`
}
