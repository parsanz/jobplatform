"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient, isApiErrorResponse } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import { loginSchema, type LoginValues } from "@/lib/validations/login"
import { useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type LoginResponse = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
}

type LoginFormProps = {
  onSuccess: (user: LoginResponse["user"]) => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const setSession = useAuthStore((state) => state.setSession)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)

    try {
      const response = await apiClient.post<LoginResponse>("/auth/login/", values)
      setSession(
        { access: response.data.access, refresh: response.data.refresh },
        response.data.user
      )
      onSuccess(response.data.user)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (axiosError.response?.status === 429) {
        setSubmitError(fa.login.rateLimited)
        return
      }

      if (isApiErrorResponse(data)) {
        const authError = data.errors.find(
          (item) =>
            item.field === "non_field_errors" ||
            item.field === "detail" ||
            item.code === "no_active_account"
        )
        if (authError) {
          setError("email", {
            message: translateApiErrorMessage(authError.message),
          })
          return
        }
      }

      setError("email", { message: fa.login.invalidCredentials })
    }
  })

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

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">{fa.auth.password}</Label>
            <Input
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={Boolean(errors.password)}
              autoComplete="current-password"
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

          {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

          <Button className="w-full" disabled={isSubmitting} size="lg" type="submit">
            {isSubmitting ? fa.login.signingIn : fa.login.signIn}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            <Link className="text-primary hover:underline" href="/reset-password">
              {fa.login.forgotPassword}
            </Link>
          </p>

          <p className="text-center text-sm text-muted-foreground">
            {fa.login.noAccount}{" "}
            <Link className="text-primary hover:underline" href="/register/seeker">
              {fa.auth.registerSeekerTitle}
            </Link>
            {" · "}
            <Link className="text-primary hover:underline" href="/register/employer">
              {fa.auth.registerEmployer}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
