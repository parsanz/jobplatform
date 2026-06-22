"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Briefcase, ChevronLeft } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { ApplicationSummary } from "@/lib/validations/applications"

export default function SeekerApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadApplications() {
      setIsLoading(true)
      setLoadError(null)
      try {
        const response = await apiClient.get<ApplicationSummary[]>("/me/applications/")
        if (isMounted) {
          setApplications(response.data)
        }
      } catch {
        if (isMounted) {
          setLoadError(fa.seekerApplications.loadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadApplications()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.seekerApplications.badge}
        description={fa.seekerApplications.description}
        title={fa.seekerApplications.title}
      />

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.seekerApplications.loading}
        </section>
      ) : null}

      {!isLoading && loadError ? (
        <ErrorState
          description={loadError}
          onRetry={() => window.location.reload()}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !loadError && applications.length === 0 ? (
        <EmptyState
          ctaLabel={fa.seekerApplications.emptyCta}
          description={fa.seekerApplications.emptyDescription}
          Icon={Briefcase}
          onCtaClick={() => {
            window.location.href = "/jobs"
          }}
          title={fa.seekerApplications.emptyTitle}
        />
      ) : null}

      {!isLoading && !loadError && applications.length > 0 ? (
        <section className="flex flex-col gap-3">
          {applications.map((application) => (
            <Link
              key={application.id}
              className="surface-card flex flex-col gap-3 p-5 transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:flex-row sm:items-center sm:justify-between"
              href={`/seeker/applications/${application.id}`}
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold text-primary">
                  {application.job.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{application.company.name}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {fa.seekerApplications.appliedAt}{" "}
                  {new Intl.DateTimeFormat("fa-IR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }).format(new Date(application.applied_at))}
                </p>
              </div>
              <div className="flex items-center gap-2 sm:shrink-0">
                <ApplicationStatusBadge status={application.status} />
                <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  )
}
