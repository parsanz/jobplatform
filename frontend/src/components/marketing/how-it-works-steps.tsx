import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"

type Step = {
  title: string
  description: string
}

type HowItWorksStepsProps = {
  title: string
  subtitle?: string
  steps: readonly Step[]
  showFullGuideLink?: boolean
  className?: string
}

export function HowItWorksSteps({
  title,
  subtitle,
  steps,
  showFullGuideLink = false,
  className,
}: HowItWorksStepsProps) {
  return (
    <section className={cn("space-y-6", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary md:text-2xl">{title}</h2>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {showFullGuideLink ? (
          <Link
            className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-accent"
            href="/how-it-works"
          >
            {fa.landing.howItWorksLink}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="surface-card relative flex flex-col gap-3 p-5"
          >
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-full bg-highlight text-sm font-bold text-primary"
            >
              {(index + 1).toLocaleString("fa-IR")}
            </span>
            <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
