"use client"

import { Briefcase } from "lucide-react"

import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { fa } from "@/lib/i18n/fa"
import { useAuthStore } from "@/stores/auth-store"

export default function EmployerJobsPage() {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerJobs.badge}
        description={fa.employerJobs.description}
        title={fa.employerJobs.title}
      />
      {user?.role === "employer" ? (
        <section className="surface-card p-5">
          <p className="text-sm text-muted-foreground">{fa.employerJobs.companyLabel}</p>
          <p className="mt-1 text-base font-medium text-primary">{user.email}</p>
        </section>
      ) : null}
      <EmptyState
        description={fa.employerJobs.emptyDescription}
        Icon={Briefcase}
        title={fa.employerJobs.emptyTitle}
      />
    </div>
  )
}
