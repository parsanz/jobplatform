"use client"

import Link from "next/link"
import { use } from "react"

import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { useMeApplicationQuery } from "@/lib/api/hooks/me/application"
import { fa } from "@/lib/i18n/fa"

type ApplicationDetailPageProps = {
  params: Promise<{ id: string }>
}

export default function SeekerApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const { id: applicationId } = use(params)
  const { data: application, isLoading, isError, refetch } = useMeApplicationQuery(applicationId)

  if (isLoading) {
    return (
      <section className="surface-card p-8 text-center text-sm text-muted-foreground">
        {fa.seekerApplications.loading}
      </section>
    )
  }

  if (isError || !application) {
    return (
      <ErrorState
        description={fa.seekerApplications.detailLoadFailed}
        onRetry={() => void refetch()}
        title={fa.states.errorTitle}
      />
    )
  }

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex justify-start">
        <Button asChild variant="outline">
          <Link href="/seeker/applications">{fa.seekerApplications.backToList}</Link>
        </Button>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-primary">{application.job.title}</h1>
          <ApplicationStatusBadge status={application.status} />
        </div>
        <p className="text-sm text-muted-foreground">{application.company.name}</p>
        <p className="text-xs text-muted-foreground">
          {fa.seekerApplications.appliedAt}{" "}
          {new Intl.DateTimeFormat("fa-IR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }).format(new Date(application.applied_at))}
          {" · "}
          {fa.seekerApplications.updatedAt}{" "}
          {new Intl.DateTimeFormat("fa-IR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }).format(new Date(application.updated_at))}
        </p>
      </header>

      <section className="surface-card p-6">
        <h2 className="text-base font-semibold text-primary">{fa.seekerApplications.snapshotTitle}</h2>
        <div className="mt-4 space-y-3 text-sm">
          <p>
            <span className="text-muted-foreground">{fa.auth.fullName}: </span>
            {application.snapshot.full_name}
          </p>
          {application.snapshot.headline ? (
            <p>
              <span className="text-muted-foreground">{fa.seekerProfile.headline}: </span>
              {application.snapshot.headline}
            </p>
          ) : null}
          {application.snapshot.location ? (
            <p>
              <span className="text-muted-foreground">{fa.seekerProfile.location}: </span>
              {application.snapshot.location}
            </p>
          ) : null}
          {application.snapshot.resume ? (
            <p>
              <span className="text-muted-foreground">{fa.seekerApplications.resumeLabel}: </span>
              {application.snapshot.resume.original_filename}
            </p>
          ) : null}
          {application.snapshot.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {application.snapshot.skills.map((skill) => (
                <span
                  key={skill.id}
                  className="rounded-full bg-highlight px-3 py-1 text-xs font-medium text-primary"
                >
                  {skill.name_fa}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </article>
  )
}
