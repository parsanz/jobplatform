import { Suspense } from "react"
import { notFound } from "next/navigation"

import { LoginPreview } from "@/components/seeker/login/login-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی ورود و ثبت‌نام",
  robots: { index: false },
}

/** Design preview of sign-in / sign-up with mobile number, code and هویتک (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function LoginPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <LoginPreview />
    </Suspense>
  )
}
