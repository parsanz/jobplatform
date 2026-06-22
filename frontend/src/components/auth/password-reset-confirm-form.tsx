"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { usePasswordResetConfirmMutation } from "@/lib/api/hooks/auth/password-reset-confirm"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  passwordResetConfirmSchema,
  type PasswordResetConfirmValues,
} from "@/lib/validations/password-reset"

import type { AxiosError } from "axios"


type PasswordResetConfirmFormProps = {
  token: string
}

export function PasswordResetConfirmForm({ token }: PasswordResetConfirmFormProps) {
  const router = useRouter()
  const confirmMutation = usePasswordResetConfirmMutation()
  const [tokenInvalid, setTokenInvalid] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordResetConfirmValues>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: {
      token,
      password: "",
      password_confirm: "",
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)

    try {
      await confirmMutation.mutateAsync(values)
      setIsComplete(true)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (isApiErrorResponse(data)) {
        const fieldErrors = mapApiErrorsToForm(data.errors)
        if (fieldErrors.token) {
          setTokenInvalid(true)
          return
        }

        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field in values) {
            setError(field as keyof PasswordResetConfirmValues, {
              message: translateApiErrorMessage(message),
            })
          }
        }
        return
      }

      setSubmitError(fa.passwordReset.confirmFailed)
    }
  })

  if (tokenInvalid) {
    return (
      <ErrorState
        description={fa.passwordReset.tokenInvalidDescription}
        retryLabel={fa.passwordReset.requestNewLink}
        onRetry={() => router.push("/reset-password")}
        title={fa.passwordReset.tokenInvalidTitle}
      />
    )
  }

  if (isComplete) {
    return (
      <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-success">
        <CardContent className="pt-6">
          <section className="rounded-xl border border-success/25 bg-success/5 p-4 text-center">
            <p className="text-sm leading-6 text-foreground">{fa.passwordReset.confirmSuccess}</p>
          </section>
          <div className="mt-4 text-center">
            <Button asChild className="w-full" size="lg">
              <Link href="/login">{fa.passwordReset.backToLogin}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-primary">
      <CardContent className="pt-6">
        <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
          <input type="hidden" {...register("token")} />

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">{fa.auth.password}</Label>
            <Input
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
              className="text-start"
              dir="ltr"
              id="password"
              type="password"
              {...register("password")}
            />
            {errors.password ? (
              <p className="text-sm text-destructive" id="password-error">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password_confirm">{fa.auth.passwordConfirm}</Label>
            <Input
              aria-describedby={errors.password_confirm ? "password_confirm-error" : undefined}
              aria-invalid={Boolean(errors.password_confirm)}
              autoComplete="new-password"
              className="text-start"
              dir="ltr"
              id="password_confirm"
              type="password"
              {...register("password_confirm")}
            />
            {errors.password_confirm ? (
              <p className="text-sm text-destructive" id="password_confirm-error">
                {errors.password_confirm.message}
              </p>
            ) : null}
          </div>

          {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

          <Button className="w-full" disabled={isSubmitting || confirmMutation.isPending} size="lg" type="submit">
            {isSubmitting || confirmMutation.isPending ? fa.passwordReset.updating : fa.passwordReset.updatePassword}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
