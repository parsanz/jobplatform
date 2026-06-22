"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AlertCircle } from "lucide-react"

import { ApplyBar } from "@/components/jobs/apply-bar"
import { JobDetailHeader } from "@/components/jobs/job-detail-header"
import { JobSkillsBadges } from "@/components/jobs/job-skills-badges"
import { JobDetailSkeleton } from "@/components/jobs/job-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { PublicJobDetail } from "@/lib/validations/public-jobs"

type JobDetailPageProps = {
  params: Promise<{ id: string }>
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const [jobId, setJobId] = useState<string | null>(null)
  const [job, setJob] = useState<PublicJobDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function resolveParams() {
      const resolved = await params
      if (isMounted) {
        setJobId(resolved.id)
      }
    }

    void resolveParams()

    return () => {
      isMounted = false
    }
  }, [params])

  useEffect(() => {
    if (!jobId) {
      return
    }

    let isMounted = true

    async function loadJob() {
      setIsLoading(true)
      setLoadError(null)

      try {
        const response = await apiClient.get<PublicJobDetail>(`/jobs/${jobId}/`)
        if (isMounted) {
          setJob(response.data)
        }
      } catch {
        if (isMounted) {
          setLoadError(fa.jobs.detailLoadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadJob()

    return () => {
      isMounted = false
    }
  }, [jobId])

  if (isLoading) {
    return <JobDetailSkeleton />
  }

  if (loadError || !job) {
    return (
      <ErrorState
        description={loadError ?? fa.jobs.detailLoadFailed}
        onRetry={() => window.location.reload()}
        title={fa.states.errorTitle}
      />
    )
  }

  const isClosed = job.status === "closed"

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex justify-start">
        <Button asChild variant="outline">
          <Link href="/jobs">{fa.jobs.backToBrowse}</Link>
        </Button>
      </div>

      <JobDetailHeader job={job} />
      <JobSkillsBadges skills={job.skills} />

      {isClosed ? (
        <section
          className="flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>{fa.jobs.closedAlert}</p>
        </section>
      ) : null}

      <section className="surface-card p-6">
        <div className="whitespace-pre-wrap text-sm leading-7 text-foreground">
          {job.description_md}
        </div>
      </section>

      {job.company.description ? (
        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-primary">{fa.jobs.aboutCompany}</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{job.company.description}</p>
        </section>
      ) : null}

      {!isClosed ? <ApplyBar jobId={job.id} jobTitle={job.title} /> : null}
    </article>
  )
}
