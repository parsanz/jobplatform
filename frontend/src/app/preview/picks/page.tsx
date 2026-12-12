import { Suspense } from "react"
import { notFound } from "next/navigation"

import { PicksPreview } from "@/components/seeker/picks/picks-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی پیشنهاد هوشمند",
  robots: { index: false },
}

/** Design preview of smart picks: fresh jobs matched to the resume (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function PicksPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <PicksPreview />
    </Suspense>
  )
}
