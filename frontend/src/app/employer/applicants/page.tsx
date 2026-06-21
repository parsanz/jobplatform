import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { fa } from "@/lib/i18n/fa"

import { Users } from "lucide-react"

export default function EmployerApplicantsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerApplicants.badge}
        description={fa.employerApplicants.description}
        title={fa.employerApplicants.title}
      />
      <EmptyState
        description={fa.employerApplicants.emptyDescription}
        Icon={Users}
        title={fa.employerApplicants.emptyTitle}
      />
    </div>
  )
}
