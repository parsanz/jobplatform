import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const loginSchema = z.object({
  email: z.email(fa.validation.emailInvalid),
  password: z.string().min(1, fa.validation.passwordRequired),
})

export type LoginValues = z.infer<typeof loginSchema>
