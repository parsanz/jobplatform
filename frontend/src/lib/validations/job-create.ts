import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const employmentTypes = [
  "full_time",
  "part_time",
  "contract",
  "internship",
] as const

export type EmploymentType = (typeof employmentTypes)[number]

export const jobCreateSchema = z.object({
  title: z.string().trim().min(1, fa.validation.jobTitleRequired),
  description_md: z.string().trim().min(1, fa.validation.jobDescriptionRequired),
  location: z.string(),
  employment_type: z.union([z.enum(employmentTypes), z.literal("")]),
  skill_ids: z.array(z.string()).min(1, fa.validation.skillsRequired),
})

export type JobCreateValues = z.infer<typeof jobCreateSchema>

export type JobCreateResponse = JobCreateValues & {
  id: string
  status: "open" | "closed"
  published_at: string
  created_at: string
  updated_at: string
  skills: Array<{
    id: string
    name_en: string
    name_fa: string
    slug: string
  }>
}

export type JobResponse = JobCreateResponse
