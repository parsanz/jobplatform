import { AuthPage } from "@/components/layout/auth-page"
import { PasswordResetRequestForm } from "@/components/auth/password-reset-request-form"
import { fa } from "@/lib/i18n/fa"

export default function ResetPasswordPage() {
  return (
    <AuthPage
      badge={fa.passwordReset.badge}
      description={fa.passwordReset.requestDescription}
      title={fa.passwordReset.requestTitle}
    >
      <PasswordResetRequestForm />
    </AuthPage>
  )
}
