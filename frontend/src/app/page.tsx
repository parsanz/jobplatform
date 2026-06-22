import Link from "next/link"
import { Suspense } from "react"

import { JobsBrowse } from "@/components/jobs/jobs-browse"
import { PageHero } from "@/components/layout/page-hero"
import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export default function Home() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHero
        badge={fa.home.badge}
        description={fa.home.subtitle}
        gradientTitle
        title={fa.home.title}
      />

      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/jobs">{fa.home.emptyCta}</Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <section className="surface-card p-8 text-center text-sm text-muted-foreground">
            {fa.jobs.loading}
          </section>
        }
      >
        <JobsBrowse compact />
      </Suspense>
    </div>
  )
}
