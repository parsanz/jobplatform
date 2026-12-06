import { Suspense } from "react"
import { notFound } from "next/navigation"

import { JobsPreview } from "@/components/seeker/jobs/jobs-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی آگهی‌ها",
  robots: { index: false },
}

/** Design preview of the jobs search with sample data (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function JobsPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <JobsPreview />
    </Suspense>
  )
}
