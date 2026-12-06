"use client"

import { useCallback, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import type { AxiosError } from "axios"

import { isApiErrorResponse } from "@/lib/api/client"
import { applyToJob } from "@/lib/api/hooks/jobs/apply"
import { useJobDetail } from "@/lib/api/hooks/jobs/detail"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeProfileQuery } from "@/lib/api/hooks/me/profile"
import { queryKeys } from "@/lib/api/query-keys"
import { translateApiErrorMessage } from "@/lib/i18n/fa"
import { isUrgentPublished } from "@/lib/jobs/badges"
import type { PublicJobCard } from "@/lib/validations/public-jobs"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"
import { showToast } from "@/stores/toast-store"

import { JobsScreen } from "./jobs-screen"
import type { DetailState, JobListing } from "./types"

function toListing(card: PublicJobCard, skillIds: Set<string>): JobListing {
  const matched = card.skills.filter((skill) => skillIds.has(skill.id)).length
  const match = skillIds.size && card.skills.length ? Math.round((matched / card.skills.length) * 100) : 0
  return {
    id: card.id,
    title: card.title,
    company: card.company_name,
    location: card.location,
    employmentType: card.employment_type,
    publishedAt: card.published_at,
    urgent: isUrgentPublished(card.published_at),
    remote: /دورکاری|remote/i.test(card.location),
    match: match >= 50 ? match : undefined,
    card,
  }
}

/** Jobs search backed by the real API. Salary/experience filters stay hidden until the API has those fields. */
export function JobsLive() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const hydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const isSeeker = hydrated && user?.role === "job_seeker"

  const q = searchParams.get("q") ?? ""
  const jobsQuery = useJobsList({ q: q || undefined, page_size: 100 })
  const profileQuery = useMeProfileQuery({ enabled: isSeeker })
  const applicationsQuery = useMeApplicationsQuery(undefined, {
    enabled: isSeeker,
  })

  const skillIds = useMemo(() => new Set(profileQuery.data?.skills.map((skill) => skill.id) ?? []), [profileQuery.data?.skills])
  const listings = useMemo(
    () => (jobsQuery.data?.results ?? []).map((card) => toListing(card, skillIds)),
    [jobsQuery.data?.results, skillIds],
  )
  const appliedIds = useMemo(() => new Set((applicationsQuery.data ?? []).map((item) => item.job.id)), [applicationsQuery.data])

  const useDetail = useCallback(
    function useLiveDetail(job: JobListing | null): DetailState {
      const query = useJobDetail(job?.id ?? "", { enabled: Boolean(job) })
      if (query.isError) return { status: "error", retry: () => void query.refetch() }
      if (!query.data || query.data.id !== job?.id) return { status: "loading" }
      const data = query.data
      return {
        status: "ready",
        detail: {
          id: data.id,
          description: data.description_md,
          skills: data.skills.map((skill) => ({
            name: skill.name_fa || skill.name_en,
            matched: skillIds.has(skill.id),
          })),
          company: {
            id: data.company.id,
            name: data.company.name,
            about: data.company.description || undefined,
            city: data.company.location || undefined,
            website: data.company.website || undefined,
            openJobs: listings.filter((item) => item.company === data.company.name).length || undefined,
          },
        },
      }
    },
    [listings, skillIds],
  )

  const onApply = useCallback(
    async (job: JobListing) => {
      try {
        await applyToJob(job.id)
        void queryClient.invalidateQueries({
          queryKey: queryKeys.me.applications(),
        })
        showToast("درخواستت ارسال شد", "success", {
          description: `${job.title} · ${job.company}`,
        })
      } catch (error) {
        const data = (error as AxiosError).response?.data
        const message = isApiErrorResponse(data) ? translateApiErrorMessage(data.errors[0]?.message ?? "") : ""
        showToast("درخواست ارسال نشد", "destructive", {
          description: message || "پروفایل و رزومه‌ات رو کامل کن و دوباره امتحان کن",
          action: {
            label: "پروفایل",
            onClick: () => router.push("/seeker/profile"),
          },
        })
        throw error
      }
    },
    [queryClient, router],
  )

  const current = searchParams.toString()
  return (
    <JobsScreen
      appliedIds={appliedIds}
      capabilities={{ salary: false, experience: false, serverQuery: true }}
      error={jobsQuery.isError ? { retry: () => void jobsQuery.refetch() } : null}
      listings={listings}
      loading={jobsQuery.isLoading}
      onApply={onApply}
      seeker={{
        signedIn: isSeeker,
        loginHref: `/login?next=${encodeURIComponent(`/jobs${current ? `?${current}` : ""}`)}`,
        profileHref: "/seeker/profile",
      }}
      useDetail={useDetail}
    />
  )
}
