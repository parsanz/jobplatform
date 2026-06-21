import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const employerRegisterSchema = z
  .object({
    email: z.email(fa.validation.emailInvalid),
    company_name: z.string().trim().min(1, fa.validation.companyNameRequired),
    password: z.string().min(8, fa.validation.passwordMin),
    password_confirm: z.string().min(8, fa.validation.passwordConfirmMin),
  })
  .refine((values) => values.password === values.password_confirm, {
    message: fa.validation.passwordMismatch,
    path: ["password_confirm"],
  })

export type EmployerRegisterValues = z.infer<typeof employerRegisterSchema>
