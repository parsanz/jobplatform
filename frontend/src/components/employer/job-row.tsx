import Link from "next/link"
import { ChevronLeft, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"
import type { EmployerJobSummary } from "@/lib/validations/employer-jobs"

type JobRowProps = {
  job: EmployerJobSummary
}

export function JobRow({ job }: JobRowProps) {
  const isOpen = job.status === "open"

  return (
    <article className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="truncate text-base font-semibold text-primary">{job.title}</h2>
          <span
            className={
              isOpen
                ? "rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                : "rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
            }
          >
            {isOpen ? fa.employerJobs.statusOpen : fa.employerJobs.statusClosed}
          </span>
        </div>
        {job.location ? (
          <p className="mt-1 text-sm text-muted-foreground">{job.location}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 sm:shrink-0">
        <Button asChild size="sm" variant="outline">
          <Link href={`/employer/jobs/${job.id}/edit`}>{fa.employerJobs.editJob}</Link>
        </Button>
        <Button asChild  size="sm">
          <Link className="text-secondary-foreground flex  items-center justify-between" href={`/employer/jobs/${job.id}/applicants`}>
            <Users aria-hidden="true" className=" size-4" color="#fff" />
            <span className="text-primary-foreground text-xs">{fa.employerJobs.viewApplicants}</span>
            <ChevronLeft aria-hidden="true" className="size-4"  color="#fff"/>
          </Link>
        </Button>
      </div>
    </article>
  )
}
