import { Suspense } from "react"

import { StartFlow } from "@/components/seeker/start/start-flow"

/** Signed in or not, home is the map of jobs around you. */
export default function SeekerHomePage() {
  return (
    <Suspense fallback={null}>
      <StartFlow />
    </Suspense>
  )
}
