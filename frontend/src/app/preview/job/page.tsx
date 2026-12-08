import { Suspense } from "react"
import { notFound } from "next/navigation"

import { JobPreview } from "@/components/job/job-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی صفحه‌ی آگهی",
  robots: { index: false },
}

/** Design preview of the job detail page and its flows (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function JobPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <JobPreview />
    </Suspense>
  )
}
