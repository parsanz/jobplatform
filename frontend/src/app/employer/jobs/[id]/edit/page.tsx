import { JobEditorForm } from "@/components/employer/job-editor-form"
import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

type EditEmployerJobPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditEmployerJobPage({ params }: EditEmployerJobPageProps) {
  const { id } = await params

  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.jobEditor.editBadge}
        description={fa.jobEditor.editDescription}
        title={fa.jobEditor.editTitle}
      />
      <JobEditorForm jobId={id} />
    </div>
  )
}
