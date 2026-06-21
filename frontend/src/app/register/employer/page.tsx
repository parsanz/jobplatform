"use client"

import { useRouter } from "next/navigation"

import { RegisterEmployerForm } from "@/components/auth/register-employer-form"
import { AuthPage } from "@/components/layout/auth-page"
import { fa } from "@/lib/i18n/fa"

export default function RegisterEmployerPage() {
  const router = useRouter()

  return (
    <AuthPage
      badge={fa.employerRegister.badge}
      description={fa.employerRegister.description}
      title={fa.employerRegister.title}
    >
      <RegisterEmployerForm hideHeader onSuccess={() => router.push("/employer/jobs")} />
    </AuthPage>
  )
}
