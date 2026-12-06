import { Suspense } from "react"

import { JobsLive } from "@/components/seeker/jobs/jobs-live"

export const metadata = {
  title: "آگهی‌های استخدام",
}

export default function JobsPage() {
  return (
    <Suspense fallback={null}>
      <JobsLive />
    </Suspense>
  )
}
