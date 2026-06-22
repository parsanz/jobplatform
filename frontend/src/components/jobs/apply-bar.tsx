import Link from "next/link"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

type ApplyBarProps = {
  jobId: string
}

export function ApplyBar({ jobId }: ApplyBarProps) {
  const loginHref = `/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`

  return (
    <section className="sticky bottom-0 z-10 -mx-6 border-t border-primary/15 bg-card/95 px-6 py-4 backdrop-blur md:static md:mx-0 md:rounded-xl md:border md:shadow-md md:shadow-primary/5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{fa.jobs.applyGuestHint}</p>
        <Button asChild className="min-h-11 w-full sm:w-auto">
          <Link href={loginHref}>{fa.jobs.signInToApply}</Link>
        </Button>
      </div>
    </section>
  )
}
