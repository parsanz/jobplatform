"use client"

import Link from "next/link"
import { Bookmark, Trash2 } from "lucide-react"

import { JobCard } from "@/components/jobs/job-card"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import { useSavedJobsStore } from "@/stores/saved-jobs-store"

export default function SavedJobsPage() {
  const jobs = useSavedJobsStore((state) => Object.values(state.jobs))
  const removeSaved = useSavedJobsStore((state) => state.removeSaved)

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.savedJobs.badge}
        description={fa.savedJobs.description}
        title={fa.savedJobs.title}
      />

      {jobs.length === 0 ? (
        <EmptyState
          ctaHref="/jobs"
          ctaLabel={fa.savedJobs.emptyCta}
          description={fa.savedJobs.emptyDescription}
          Icon={Bookmark}
          title={fa.savedJobs.emptyTitle}
        />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <div key={job.id} className="relative">
              <JobCard job={job} />
              <Button
                aria-label={fa.savedJobs.remove}
                className="absolute start-3 top-3"
                onClick={() => {
                  removeSaved(job.id)
                  showToast(fa.jobs.unsaveJobSuccess)
                }}
                size="icon-xs"
                type="button"
                variant="secondary"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
              </Button>
            </div>
          ))}
        </section>
      )}

      {jobs.length > 0 ? (
        <div className="flex justify-center">
          <Button asChild variant="outline">
            <Link href="/jobs">{fa.savedJobs.emptyCta}</Link>
          </Button>
        </div>
      ) : null}
    </div>
  )
}
