import { Suspense } from "react"
import { notFound } from "next/navigation"

import { StartFlow } from "@/components/seeker/start/start-flow"

export const metadata = {
  title: "پیش‌نمایش طراحی صفحه‌ی اول",
  robots: { index: false },
}

/** Design preview of the map-first start screen for seekers and employers (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function StartPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return (
    <Suspense fallback={null}>
      <StartFlow />
    </Suspense>
  )
}
