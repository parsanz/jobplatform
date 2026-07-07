"use client"

import Link from "next/link"
import { ArrowLeft, Briefcase, ChevronLeft } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { ProfileCompletenessCard } from "@/components/dashboard/profile-completeness-card"
import { FlatPageHeader } from "@/components/layout/flat-page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeProfileQuery } from "@/lib/api/hooks/me/profile"
import { fa } from "@/lib/i18n/fa"
import type { ApplicationSummary } from "@/lib/validations/applications"

const RECENT_APPLICATIONS_LIMIT = 5

export default function SeekerDashboardPage() {
  const {
    data: profile = null,
    isLoading: profileLoading,
    isError: profileError,
    refetch: refetchProfile,
  } = useMeProfileQuery()
  const {
    data: applications = [],
    isLoading: applicationsLoading,
    isError: applicationsError,
    refetch: refetchApplications,
  } = useMeApplicationsQuery()

  const isLoading = profileLoading || applicationsLoading
  const isError = profileError || applicationsError
  const recentApplications = (applications as ApplicationSummary[]).slice(
    0,
    RECENT_APPLICATIONS_LIMIT
  )

  return (
    <div className="flex flex-col gap-6">
      <FlatPageHeader
        badge={fa.seekerDashboard.badge}
        description={fa.seekerDashboard.description}
        title={fa.seekerDashboard.title}
      />

      {isLoading ? (
        <section className="surface-card p-8 text-center text-sm text-muted-foreground">
          {fa.seekerDashboard.loading}
        </section>
      ) : null}

      {!isLoading && isError ? (
        <ErrorState
          description={fa.seekerDashboard.loadFailed}
          onRetry={() => {
            void refetchProfile()
            void refetchApplications()
          }}
          title={fa.states.errorTitle}
        />
      ) : null}

      {!isLoading && !isError ? (
        <>
          <ProfileCompletenessCard profile={profile} />

          <div className="flex flex-wrap gap-3">
            <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
              <Link href="/jobs">
                {fa.seekerDashboard.browseCta}
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/seeker/applications">{fa.seekerDashboard.viewAllApplications}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/seeker/saved">{fa.nav.savedJobs}</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/seeker/recommended">{fa.nav.recommendedJobs}</Link>
            </Button>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-primary">
                {fa.seekerDashboard.recentApplicationsTitle}
              </h2>
              {applications.length > RECENT_APPLICATIONS_LIMIT ? (
                <Link
                  className="text-sm font-medium text-primary hover:text-accent"
                  href="/seeker/applications"
                >
                  {fa.seekerDashboard.viewAllApplications}
                </Link>
              ) : null}
            </div>

            {recentApplications.length === 0 ? (
              <EmptyState
                ctaHref="/jobs"
                ctaLabel={fa.seekerDashboard.browseCta}
                description={fa.seekerDashboard.noApplicationsDescription}
                Icon={Briefcase}
                title={fa.seekerDashboard.noApplicationsTitle}
              />
            ) : (
              <div className="flex flex-col gap-3">
                {recentApplications.map((application) => (
                  <Link
                    key={application.id}
                    className="surface-card flex flex-col gap-3 p-5 transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:flex-row sm:items-center sm:justify-between"
                    href={`/seeker/applications/${application.id}`}
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-primary">
                        {application.job.title}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{application.company.name}</p>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <ApplicationStatusBadge status={application.status} />
                      <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
