import Link from "next/link"
import { AlertCircle } from "lucide-react"

import type { ProfileCompletenessIssue } from "@/lib/applications/helpers"
import { fa } from "@/lib/i18n/fa"

type ProfileCompletenessChecklistProps = {
  issues: ProfileCompletenessIssue[]
}

export function ProfileCompletenessChecklist({ issues }: ProfileCompletenessChecklistProps) {
  return (
    <section
      className="rounded-xl border border-primary/20 bg-highlight/40 p-4"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">{fa.apply.checklist.title}</p>
          <ul className="space-y-2 text-sm">
            {issues.map((issue) => (
              <li key={issue.id}>
                <Link className="text-primary underline-offset-4 hover:underline" href={issue.href}>
                  {issue.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
