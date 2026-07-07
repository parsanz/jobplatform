import { Suspense } from "react"

import { JobsSplitBrowse } from "@/components/jobs/jobs-split-browse"
import { FlatPageHeader } from "@/components/layout/flat-page-header"
import { fa } from "@/lib/i18n/fa"

export default function JobsPage() {
  return (
    <div className="flex w-full flex-col gap-4">
      <FlatPageHeader
        badge={fa.jobs.badge}
        description={fa.jobs.subtitle}
        title={fa.jobs.title}
      />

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
