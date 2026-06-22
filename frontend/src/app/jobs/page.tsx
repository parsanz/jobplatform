import { Suspense } from "react"

import { JobsBrowse } from "@/components/jobs/jobs-browse"
import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

export default function JobsPage() {
  return (
    <div className="grid w-full gap-6">
      <PageHero
        badge={fa.jobs.badge}
        description={fa.jobs.subtitle}
        gradientTitle
        title={fa.jobs.title}
      />

      <Suspense
        fallback={
          <section className="surface-card p-8 text-center text-sm text-muted-foreground">
            {fa.jobs.loading}
          </section>
        }
      >
        <JobsBrowse />
      </Suspense>
    </div>
  )
}
