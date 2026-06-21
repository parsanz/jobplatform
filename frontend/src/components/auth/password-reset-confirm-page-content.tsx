"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { PasswordResetConfirmForm } from "@/components/auth/password-reset-confirm-form"
import { AuthPage } from "@/components/layout/auth-page"
import { ErrorState } from "@/components/shared/error-state"
import { fa } from "@/lib/i18n/fa"

export function PasswordResetConfirmPageContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  if (!token) {
    return (
      <AuthPage
        badge={fa.passwordReset.badge}
        description={fa.passwordReset.confirmDescription}
        title={fa.passwordReset.confirmTitle}
      >
        <ErrorState
          description={fa.passwordReset.tokenMissingDescription}
          retryLabel={fa.passwordReset.requestNewLink}
          onRetry={() => {
            window.location.href = "/reset-password"
          }}
          title={fa.passwordReset.tokenInvalidTitle}
        />
      </AuthPage>
    )
  }

  return (
    <AuthPage
      badge={fa.passwordReset.badge}
      description={fa.passwordReset.confirmDescription}
      title={fa.passwordReset.confirmTitle}
    >
      <PasswordResetConfirmForm token={token} />
      <p className="mx-auto mt-4 max-w-md text-center text-sm text-muted-foreground">
        <Link className="text-primary hover:underline" href="/login">
          {fa.passwordReset.backToLogin}
        </Link>
      </p>
    </AuthPage>
  )
}
