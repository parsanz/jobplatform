"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

import { isApiErrorResponse } from "@/lib/api/client"
import { applyToJob } from "@/lib/api/hooks/jobs/apply"
import { useJobsList } from "@/lib/api/hooks/jobs/list"
import { useMeApplicationsQuery } from "@/lib/api/hooks/me/applications"
import { useMeProfileQuery } from "@/lib/api/hooks/me/profile"
import { queryKeys } from "@/lib/api/query-keys"
import { translateApiErrorMessage } from "@/lib/i18n/fa"
import { rankJobsBySkills, sortJobs } from "@/lib/jobs/sort"
import type { ApplicationSummary } from "@/lib/validations/applications"
import { showToast } from "@/stores/toast-store"

import type { AxiosError } from "axios"

import {
  HOME_CATEGORIES,
  applicationsOverview,
  companiesFromJobs,
  firstNameOf,
  notificationsFrom,
  strengthOf,
  toHomeJob,
} from "./home-data"
import { HomeScreen } from "./home-screen"
import type { HomeJob } from "./types"

/** Seeker home backed by the real API. */
export function SeekerHomeLive() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const profileQuery = useMeProfileQuery()
  const jobsQuery = useJobsList({ page: 1, page_size: 100 })
  const applicationsQuery = useMeApplicationsQuery()

  const profile = profileQuery.data
  const applications = useMemo(
    () => (applicationsQuery.data ?? []) as ApplicationSummary[],
    [applicationsQuery.data]
  )

  const { recommended, recent } = useMemo(() => {
    const jobs = jobsQuery.data?.results ?? []
    const skillIds = new Set(profile?.skills.map((skill) => skill.id) ?? [])
    return {
      recommended: rankJobsBySkills(jobs, skillIds)
        .slice(0, 8)
        .map((job) => toHomeJob(job, skillIds)),
      recent: sortJobs(jobs, "newest")
        .slice(0, 12)
        .map((job) => toHomeJob(job)),
    }
  }, [jobsQuery.data?.results, profile?.skills])

  const appliedJobIds = useMemo(() => new Set(applications.map((item) => item.job.id)), [applications])

  const quickApply = async (job: HomeJob) => {
    try {
      await applyToJob(job.id)
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.applications() })
      showToast("درخواستت ارسال شد", "success", { description: `${job.title} · ${job.company}` })
    } catch (error) {
      const data = (error as AxiosError).response?.data
      const message = isApiErrorResponse(data) ? translateApiErrorMessage(data.errors[0]?.message ?? "") : ""
      showToast("درخواست ارسال نشد", "destructive", {
        description: message || "پروفایل و رزومه‌ات رو کامل کن و دوباره امتحان کن",
        action: { label: "پروفایل", onClick: () => router.push("/seeker/profile") },
      })
      throw error
    }
  }

  return (
    <HomeScreen
      appliedJobIds={appliedJobIds}
      applications={applicationsQuery.data ? applicationsOverview(applications) : null}
      categories={HOME_CATEGORIES}
      companies={companiesFromJobs(jobsQuery.data?.results ?? [])}
      defaultLocation={profile?.location ?? ""}
      firstName={firstNameOf(profile?.full_name ?? "")}
      loading={profileQuery.isLoading || jobsQuery.isLoading}
      notifications={notificationsFrom(applications)}
      onQuickApply={quickApply}
      recent={recent}
      recommended={recommended}
      strength={strengthOf(profile)}
    />
  )
}
