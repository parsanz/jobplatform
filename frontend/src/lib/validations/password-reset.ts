import { z } from "zod"

import { fa } from "@/lib/i18n/fa"

export const passwordResetRequestSchema = z.object({
  email: z.email(fa.validation.emailInvalid),
})

export type PasswordResetRequestValues = z.infer<typeof passwordResetRequestSchema>

export const passwordResetConfirmSchema = z
  .object({
    token: z.string().min(1, fa.passwordReset.tokenRequired),
    password: z.string().min(8, fa.validation.passwordMin),
    password_confirm: z.string().min(8, fa.validation.passwordConfirmMin),
  })
  .refine((values) => values.password === values.password_confirm, {
    message: fa.validation.passwordMismatch,
    path: ["password_confirm"],
  })

export type PasswordResetConfirmValues = z.infer<typeof passwordResetConfirmSchema>
