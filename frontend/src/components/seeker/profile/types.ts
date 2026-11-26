import type { SeekerProfile, SeekerProfileValues } from "@/lib/validations/seeker-profile"
import type { Skill } from "@/lib/validations/skills"

/** Year + month in the Persian (Solar Hijri) calendar. Month is 1–12. */
export type YearMonth = { year: number; month: number }

export const EMPLOYMENT_TYPES = ["تمام‌وقت", "پاره‌وقت", "پروژه‌ای", "کارآموزی"] as const
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]

export type ExperienceItem = {
  id: string
  title: string
  company: string
  employment: EmploymentType
  start: YearMonth
  /** null = still working here */
  end: YearMonth | null
  summary: string
  logoUrl?: string
}

export const DEGREE_LEVELS = ["دیپلم", "کاردانی", "کارشناسی", "کارشناسی ارشد", "دکتری"] as const
export type DegreeLevel = (typeof DEGREE_LEVELS)[number]

export type EducationItem = {
  id: string
  level: DegreeLevel
  field: string
  school: string
  startYear: number
  /** null = still studying */
  endYear: number | null
}

export type CertificateItem = {
  id: string
  title: string
  meta: string
}

export const LANGUAGE_LEVELS = ["مبتدی", "پایه", "متوسط", "پیشرفته", "زبان مادری"] as const

export type LanguageItem = {
  id: string
  name: string
  /** 1–5, maps onto LANGUAGE_LEVELS */
  level: number
}

export type SalaryPreference = {
  /** millions of toman per month */
  min: number
  max: number
  negotiable: boolean
  employersOnly: boolean
}

export type JobPreferences = {
  titles: string[]
  workTypes: string[]
  cities: string[]
  salary: SalaryPreference | null
  start: string | null
}

export type PerformanceStat = {
  id: string
  label: string
  value: number
  badge?: { label: string; tone: "green" | "blue" }
}

export type ExtractedResumeData = {
  experience: (ExperienceItem & { duplicate?: boolean })[]
  skills: string[]
  certificates: CertificateItem[]
}

/**
 * Profile content the backend does not store yet. The live page leaves these out (so nothing
 * fake is shown to real users); the design preview fills them and keeps edits in memory.
 */
export type ProfileExtras = {
  photoUrl?: string | null
  performance?: PerformanceStat[]
  experience?: ExperienceItem[]
  education?: EducationItem[]
  certificates?: CertificateItem[]
  languages?: LanguageItem[]
  preferences?: JobPreferences
  /** What the parser found in the uploaded resume (preview only). */
  resumeInsights?: ExtractedResumeData
  currentCompany?: string
  emailVerified?: boolean
  /** Open-to-work + privacy controls (stored on this device only until the API supports them). */
  visibilitySettings?: boolean
}

export type UploadOptions = {
  onProgress: (fraction: number) => void
  signal: AbortSignal
}

/** Everything the profile screen can do. Live and preview modes provide different implementations. */
export type ProfileActions = {
  saveProfile: (values: SeekerProfileValues) => Promise<SeekerProfile>
  saveSkills: (skillIds: string[]) => Promise<SeekerProfile>
  uploadResume: (file: File, options: UploadOptions) => Promise<SeekerProfile>
  viewResume: () => Promise<void>
  downloadResume: () => Promise<void>
  logout: () => Promise<void>
  /** Only when the backend (or preview) can store the extra sections. */
  saveExtras?: (next: ProfileExtras) => Promise<void>
  /** Returns the URL of the stored photo. */
  uploadPhoto?: (file: File) => Promise<string>
  /** Adds skills by Persian name (used by the resume review). */
  addSkillsByName?: (names: string[]) => Promise<SeekerProfile>
}

export type ProfileScreenProps = {
  profile: SeekerProfile
  extras: ProfileExtras
  actions: ProfileActions
  skillsCatalog: Skill[]
  skillsCatalogLoading?: boolean
  shareUrl: string
}
