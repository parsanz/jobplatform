import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const contactSchema = z.object({
  name: z.string().trim().min(1, fa.validation.fullNameRequired),
  email: z.email(fa.validation.emailInvalid),
  message: z.string().trim().min(1, fa.contact.messageRequired),
})

export type ContactValues = z.infer<typeof contactSchema>
