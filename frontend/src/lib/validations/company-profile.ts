import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const companyProfileSchema = z.object({
  name: z.string().trim().min(1, fa.validation.companyNameRequired),
  description: z.string(),
  website: z.union([z.literal(""), z.url(fa.validation.websiteInvalid)]),
  location: z.string(),
})

export type CompanyProfileValues = z.infer<typeof companyProfileSchema>

export type CompanyProfile = CompanyProfileValues & {
  id: string
  created_at: string
  updated_at: string
}
