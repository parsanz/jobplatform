"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import { LoginForm } from "@/components/auth/login-form"
import { AuthPage } from "@/components/layout/auth-page"
import { fa } from "@/lib/i18n/fa"

function defaultDestination(role: "job_seeker" | "employer"): string {
  return role === "employer" ? "/employer/jobs" : "/seeker/profile"
}

export function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next")

  const handleSuccess = useCallback(
    (user: { role: "job_seeker" | "employer" }) => {
      const destination = nextPath || defaultDestination(user.role)
      router.push(destination)
    },
    [nextPath, router]
  )

  return (
    <AuthPage badge={fa.login.badge} description={fa.login.description} title={fa.login.title}>
      <LoginForm onSuccess={handleSuccess} />
    </AuthPage>
  )
}
