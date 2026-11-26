import type { ProfileStrength } from "@/components/seeker/profile/profile-strength"
import type { EmploymentType } from "@/lib/validations/job-create"
import type { PublicJobCard } from "@/lib/validations/public-jobs"

export type HomeJob = {
  id: string
  title: string
  company: string
  location: string
  employmentType: EmploymentType | ""
  publishedAt: string | null
  /** 0–100, only for recommendations */
  match?: number
  /** e.g. "۲۰ تا ۲۸ میلیون" — the API has no salary yet, so live jobs leave it empty */
  salary?: string
  verified?: boolean
  remote?: boolean
  /** Original API card, used for saving */
  card: PublicJobCard
}

export type ApplicationsOverview = {
  sent: number
  reviewed: number
  accepted: number
  highlight?: {
    title: string
    subtitle: string
    company: string
    tone: "green" | "blue"
    href: string
  }
}

export type HomeNotification = {
  id: string
  title: string
  body: string
  at: string
  tone: "green" | "blue" | "gray" | "red"
  href?: string
}

export type CategoryKey = "it" | "sales" | "services" | "driving"

export type HomeCategory = {
  key: CategoryKey
  label: string
  query: string
  /** Number of open jobs; unknown in the live API */
  count?: number
}

export type SalaryInsight = {
  roles: { id: string; label: string; average: number; min: number; max: number; bars: number[] }[]
}

export type HomeCompany = {
  id: string
  name: string
  /** Industry label, e.g. "فناوری"; unknown in the live API */
  industry?: string
  city?: string
  openJobs: number
  /** Short one-line pitch */
  tagline?: string
  /** Brand-ish hue used for the card's soft header */
  accent: string
  href: string
  verified?: boolean
}

export type QuickFilter = "urgent" | "remote" | "part_time" | "full_time" | "no_experience"

export type HomeScreenProps = {
  firstName: string
  defaultLocation: string
  strength: ProfileStrength | null
  recommended: HomeJob[]
  recent: HomeJob[]
  appliedJobIds: Set<string>
  applications: ApplicationsOverview | null
  notifications: HomeNotification[]
  categories: HomeCategory[]
  companies: HomeCompany[]
  /** Following is local-only; enable just in the design preview */
  canFollowCompanies?: boolean
  salary?: SalaryInsight
  loading?: boolean
  onQuickApply: (job: HomeJob) => Promise<void>
}
