import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export type ProfileSkillSummary = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

export type ResumeSummary = {
  id: string
  original_filename: string
  size_bytes: number
  uploaded_at: string
}

export const seekerProfileSchema = z.object({
  full_name: z.string().trim().min(1, fa.validation.fullNameRequired),
  headline: z.string(),
  location: z.string(),
  bio: z.string(),
})

export const seekerProfileSkillsSchema = z.object({
  skill_ids: z.array(z.string()).min(1, fa.validation.skillsRequired),
})

export type SeekerProfileValues = z.infer<typeof seekerProfileSchema>
export type SeekerProfileSkillsValues = z.infer<typeof seekerProfileSkillsSchema>

export type SeekerProfile = SeekerProfileValues & {
  id: string
  skills: ProfileSkillSummary[]
  resume: ResumeSummary | null
  created_at: string
  updated_at: string
}
