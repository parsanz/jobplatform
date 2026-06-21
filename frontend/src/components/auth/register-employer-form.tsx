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
  employerRegisterSchema,
  type EmployerRegisterValues,
} from "@/lib/validations/employer-register"
import { useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type EmployerRegisterResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
  company: {
    name: string
  }
}

type RegisterEmployerFormProps = {
  onSuccess: () => void
  hideHeader?: boolean
}

export function RegisterEmployerForm({ onSuccess, hideHeader = false }: RegisterEmployerFormProps) {
  const setSession = useAuthStore((state) => state.setSession)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmployerRegisterValues>({
    resolver: zodResolver(employerRegisterSchema),
    defaultValues: {
      email: "",
      company_name: "",
      password: "",
      password_confirm: "",
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)

    try {
      const response = await apiClient.post<EmployerRegisterResponse>(
        "/auth/register/employer/",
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
            setError(field as keyof EmployerRegisterValues, {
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
    <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-accent">
      {hideHeader ? null : (
        <CardHeader>
          <CardTitle>{fa.employerRegister.title}</CardTitle>
          <CardDescription>{fa.employerRegister.description}</CardDescription>
        </CardHeader>
      )}
      <CardContent className={hideHeader ? "pt-6" : undefined}>
        <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="company_name">{fa.employerRegister.companyName}</Label>
            <Input
              aria-describedby={errors.company_name ? "company_name-error" : undefined}
              aria-invalid={Boolean(errors.company_name)}
              autoComplete="organization"
              id="company_name"
              {...register("company_name")}
            />
            {errors.company_name ? (
              <p className="text-sm text-destructive" id="company_name-error">
                {errors.company_name.message}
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
            {isSubmitting ? fa.employerRegister.creatingAccount : fa.employerRegister.createAccount}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {fa.employerRegister.alreadyHaveAccount}{" "}
            <Link className="text-primary hover:underline" href="/login">
              {fa.auth.signIn}
            </Link>
          </p>
          <p className="text-center text-sm text-muted-foreground">
            {fa.employerRegister.seekingInstead}{" "}
            <Link className="text-primary hover:underline" href="/register/seeker">
              {fa.auth.registerSeekerTitle}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
