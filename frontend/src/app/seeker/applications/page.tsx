import { Briefcase } from "lucide-react"

import { PageHero } from "@/components/layout/page-hero"
import { EmptyState } from "@/components/shared/empty-state"
import { fa } from "@/lib/i18n/fa"

export default function SeekerApplicationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.seekerApplications.badge}
        description={fa.seekerApplications.description}
        title={fa.seekerApplications.title}
      />
      <EmptyState
        description={fa.seekerApplications.emptyDescription}
        Icon={Briefcase}
        title={fa.seekerApplications.emptyTitle}
      />
    </div>
  )
}
