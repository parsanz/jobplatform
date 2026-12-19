import { Suspense } from "react"

import { StartFlow } from "@/components/seeker/start/start-flow"

/**
 * The app opens straight onto the map: jobs near you, the place to start for seekers and employers alike.
 * Sample data for now. The previous card-based home stays at /preview/home.
 */
export default function Home() {
  return (
    <Suspense fallback={null}>
      <StartFlow />
    </Suspense>
  )
}
