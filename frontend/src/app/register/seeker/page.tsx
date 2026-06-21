"use client"

import { useRouter } from "next/navigation"

import { RegisterSeekerForm } from "@/components/auth/register-seeker-form"
import { AuthPage } from "@/components/layout/auth-page"
import { fa } from "@/lib/i18n/fa"

export default function RegisterSeekerPage() {
  const router = useRouter()

  return (
    <AuthPage
      badge={fa.auth.registerSeekerTitle}
      description={fa.auth.registerSeekerDescription}
      title={fa.auth.registerSeekerTitle}
    >
      <RegisterSeekerForm hideHeader onSuccess={() => router.push("/seeker/profile")} />
    </AuthPage>
  )
}
