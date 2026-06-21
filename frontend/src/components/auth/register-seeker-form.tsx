"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient, isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  seekerRegisterSchema,
  type SeekerRegisterValues,
} from "@/lib/validations/seeker-register"
import { useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type SeekerRegisterResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
  profile: {
    full_name: string
  }
}

type RegisterSeekerFormProps = {
  onSuccess: () => void
  hideHeader?: boolean
}

export function RegisterSeekerForm({ onSuccess, hideHeader = false }: RegisterSeekerFormProps) {
  const setSession = useAuthStore((state) => state.setSession)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SeekerRegisterValues>({
    resolver: zodResolver(seekerRegisterSchema),
    defaultValues: {
      email: "",
      full_name: "",
      password: "",
      password_confirm: "",
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)

    try {
      const response = await apiClient.post<SeekerRegisterResponse>(
        "/auth/register/seeker/",
        values
      )
      setSession(
        { access: response.data.access, refresh: response.data.refresh },
        response.data.user
      )
      onSuccess()
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (isApiErrorResponse(data)) {
        const fieldErrors = mapApiErrorsToForm(data.errors)
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field in values) {
            setError(field as keyof SeekerRegisterValues, {
              message: translateApiErrorMessage(message),
            })
          }
        }

        if (fieldErrors.non_field_errors) {
          setSubmitError(translateApiErrorMessage(fieldErrors.non_field_errors))
        }
        return
      }

      setSubmitError(fa.auth.registerFailed)
    }
  })

  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-primary">
      {hideHeader ? null : (
        <CardHeader>
          <CardTitle>{fa.auth.registerSeekerTitle}</CardTitle>
          <CardDescription>{fa.auth.registerSeekerDescription}</CardDescription>
        </CardHeader>
      )}
      <CardContent className={hideHeader ? "pt-6" : undefined}>
        <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="full_name">{fa.auth.fullName}</Label>
            <Input
              aria-describedby={errors.full_name ? "full_name-error" : undefined}
              aria-invalid={Boolean(errors.full_name)}
              autoComplete="name"
              id="full_name"
              {...register("full_name")}
            />
            {errors.full_name ? (
              <p className="text-sm text-destructive" id="full_name-error">
                {errors.full_name.message}
              </p>
            ) : null}
          </div>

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

          <Button className="w-full" disabled={isSubmitting} size="lg" type="submit">
            {isSubmitting ? fa.auth.creatingAccount : fa.auth.createAccount}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {fa.auth.alreadyHaveAccount}{" "}
            <Link className="text-primary hover:underline" href="/login">
              {fa.auth.signIn}
            </Link>
          </p>
          <p className="text-center text-sm text-muted-foreground">
            {fa.auth.hiringInstead}{" "}
            <Link className="text-primary hover:underline" href="/register/employer">
              {fa.auth.registerEmployer}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
