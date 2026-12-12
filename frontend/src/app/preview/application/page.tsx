import { Suspense } from "react"
import { notFound } from "next/navigation"

import { ApplicationPreview } from "@/components/seeker/applications/applications-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی جزئیات درخواست",
  robots: { index: false },
}

/** Design preview of a single application (review, interview, result, offer) (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function ApplicationPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <ApplicationPreview />
    </Suspense>
  )
}
