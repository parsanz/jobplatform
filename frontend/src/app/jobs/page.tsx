import { Suspense } from "react"

import { JobsSplitBrowse } from "@/components/jobs/jobs-split-browse"
import { fa } from "@/lib/i18n/fa"

export default function JobsPage() {
  return (
    <div className="flex w-full flex-col gap-4">
      <header className="space-y-1">
        <p className="text-sm font-medium text-primary">{fa.jobs.badge}</p>
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">{fa.jobs.title}</h1>
        <p className="text-sm text-muted-foreground">{fa.jobs.subtitle}</p>
      </header>

      <Suspense
        fallback={
          <section className="surface-card p-8 text-center text-sm text-muted-foreground">
            {fa.jobs.loading}
          </section>
        }
      >
        <JobsSplitBrowse />
      </Suspense>
    </div>
  )
}
