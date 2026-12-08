import { Suspense } from "react"
import { notFound } from "next/navigation"

import { CompanyPreview } from "@/components/company/company-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی صفحه‌ی شرکت",
  robots: { index: false },
}

/** Design preview of the company page and its flows (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function CompanyPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <CompanyPreview />
    </Suspense>
  )
}
