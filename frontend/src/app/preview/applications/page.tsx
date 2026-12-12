import { Suspense } from "react"
import { notFound } from "next/navigation"

import { ApplicationsPreview } from "@/components/seeker/applications/applications-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی درخواست‌ها",
  robots: { index: false },
}

/** Design preview of the seeker's applications list and its states (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function ApplicationsPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <ApplicationsPreview />
    </Suspense>
  )
}
