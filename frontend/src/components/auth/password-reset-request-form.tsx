"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePasswordResetRequestMutation } from "@/lib/api/hooks/auth/password-reset"
import { fa } from "@/lib/i18n/fa"
import {
  passwordResetRequestSchema,
  type PasswordResetRequestValues,
} from "@/lib/validations/password-reset"

import type { AxiosError } from "axios"


export function PasswordResetRequestForm() {
  const resetMutation = usePasswordResetRequestMutation()
  const [isSent, setIsSent] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordResetRequestValues>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: "" },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)

    try {
      await resetMutation.mutateAsync(values)
      setIsSent(true)
    } catch (error) {
      const axiosError = error as AxiosError
      if (axiosError.response?.status === 429) {
        setSubmitError(fa.passwordReset.rateLimited)
        return
      }
      setSubmitError(fa.passwordReset.requestFailed)
    }
  })

  if (isSent) {
    return (
      <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-success">
        <CardContent className="pt-6">
          <section className="rounded-xl border border-success/25 bg-success/5 p-4 text-center">
            <p className="text-sm leading-6 text-foreground">{fa.passwordReset.requestSuccess}</p>
          </section>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link className="text-primary hover:underline" href="/login">
              {fa.passwordReset.backToLogin}
            </Link>
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-primary">
      <CardContent className="pt-6">
        <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{fa.auth.email}</Label>
            <Input
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              className="text-start"
              dir="ltr"
              id="email"
              type="email"
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-sm text-destructive" id="email-error">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

          <Button className="w-full" disabled={isSubmitting || resetMutation.isPending} size="lg" type="submit">
            {isSubmitting || resetMutation.isPending ? fa.passwordReset.sending : fa.passwordReset.sendLink}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            <Link className="text-primary hover:underline" href="/login">
              {fa.passwordReset.backToLogin}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
