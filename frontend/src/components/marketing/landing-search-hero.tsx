"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { JobFiltersBar } from "@/components/jobs/job-filters-bar"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { fa } from "@/lib/i18n/fa"
import { buildJobsBrowseUrl } from "@/lib/jobs/build-browse-url"
import type { JobFilterFormValues } from "@/lib/validations/job-browse-filters"

const CITIES_LABEL = "۳۶۰+"

export function LandingSearchHero() {
  const router = useRouter()
  const { data, isLoading, isError } = useJobsList({ page: 1, page_size: 1 })
  const count = data?.count ?? 0
  const showScale = !isLoading && !isError && count > 0

  const handleNavigate = (values: JobFilterFormValues) => {
    router.push(buildJobsBrowseUrl(values))
  }

  return (
    <section className="relative overflow-hidden rounded-2xl bg-muted/40 px-6 py-12 md:px-10 md:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-5xl space-y-6 text-center motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300">
        {isLoading ? (
          <div
            aria-hidden="true"
            className="mx-auto h-10 w-72 max-w-full animate-pulse rounded-lg bg-muted"
          />
        ) : showScale ? (
          <p className="text-3xl font-bold text-foreground md:text-4xl">
            <span className="text-primary">{fa.landing.scaleJobs(count)}</span>{" "}
            <span className="text-primary">{fa.landing.scaleCities(CITIES_LABEL)}</span>
          </p>
        ) : (
          <p className="text-2xl font-bold text-foreground md:text-3xl">{fa.landing.scaleFallback}</p>
        )}

        <h2 className="text-xl font-semibold text-foreground md:text-2xl">{fa.landing.searchQuestion}</h2>

        <JobFiltersBar mode="navigate" onNavigate={handleNavigate} variant="hero" />

        <p className="text-sm text-muted-foreground">
          {fa.landing.employerPrompt}{" "}
          <Link
            className="font-medium text-primary transition-colors hover:text-accent"
            href="/register/employer"
          >
            {fa.landing.employerLink}
          </Link>
        </p>
      </div>
    </section>
  )
}
