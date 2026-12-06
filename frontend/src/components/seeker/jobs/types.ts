import type { EmploymentType } from "@/lib/validations/job-create"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

export type ExperienceLevel = "none" | "junior" | "mid" | "senior"
export type PostedWithin = "any" | "1" | "3" | "7" | "30"
export type JobSort = "relevant" | "newest" | "salary"

/** One row of the results list. Fields the API doesn't have yet stay undefined and are simply hidden. */
export type JobListing = {
  id: string
  title: string
  company: string
  companyId?: string
  /** City or "دورکاری" */
  location: string
  employmentType: EmploymentType | ""
  publishedAt: string | null
  /** Monthly salary range in million toman */
  salary?: { min: number; max: number }
  remote?: boolean
  urgent?: boolean
  verified?: boolean
  /** Employer usually answers within a few days */
  responsive?: boolean
  experience?: ExperienceLevel
  /** 0–100 skill match with the signed-in seeker */
  match?: number
  applicants?: number
  closed?: boolean
  /** Original API card, used for saving */
  card: PublicJobCard
}

export type JobSkill = { name: string; matched: boolean }

export type JobDetail = {
  id: string
  description: string
  responsibilities?: string[]
  requirements?: string[]
  benefits?: string[]
  schedule?: string
  skills: JobSkill[]
  company: {
    id?: string
    name: string
    about?: string
    size?: string
    industry?: string
    city?: string
    website?: string
    openJobs?: number
    verified?: boolean
  }
}

export type DetailState = { status: "loading" } | { status: "error"; retry: () => void } | { status: "ready"; detail: JobDetail }

export type JobFilters = {
  q: string
  city: string
  types: EmploymentType[]
  remote: boolean
  /** Minimum monthly salary in million toman; 0 = any */
  salaryMin: number
  /** Hide jobs without a stated salary */
  salaryOnly: boolean
  experience: ExperienceLevel | null
  posted: PostedWithin
  sort: JobSort
}

/** Which filters the data source can answer honestly. */
export type JobsCapabilities = {
  salary: boolean
  experience: boolean
}

export type SeekerContext = {
  signedIn: boolean
  /** Path to send guests to before applying */
  loginHref: string
  profileHref: string
}
