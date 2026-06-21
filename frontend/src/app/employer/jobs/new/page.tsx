import { JobEditorForm } from "@/components/employer/job-editor-form"
import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

export default function NewEmployerJobPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.jobEditor.badge}
        description={fa.jobEditor.description}
        title={fa.jobEditor.title}
      />
      <JobEditorForm />
    </div>
  )
}
