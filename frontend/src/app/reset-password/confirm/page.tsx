import { Suspense } from "react"

import { PasswordResetConfirmPageContent } from "@/components/auth/password-reset-confirm-page-content"

export default function ResetPasswordConfirmPage() {
  return (
    <Suspense fallback={null}>
      <PasswordResetConfirmPageContent />
    </Suspense>
  )
}
