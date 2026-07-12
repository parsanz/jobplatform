import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { HowItWorksSteps } from "@/components/marketing/how-it-works-steps"
import { PageHero } from "@/components/layout/page-hero"
import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.howItWorks.title} | ${fa.app.name}`,
  description: fa.howItWorks.description,
}

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col gap-8 pb-4">
      <PageHero
        badge={fa.howItWorks.badge}
        description={fa.howItWorks.description}
        gradientTitle
        title={fa.howItWorks.title}
      />

      <HowItWorksSteps steps={fa.howItWorks.seekerSteps} title={fa.howItWorks.seekerTitle} />
      <HowItWorksSteps steps={fa.howItWorks.employerSteps} title={fa.howItWorks.employerTitle} />

      <section className="surface-card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href="/jobs">
            {fa.howItWorks.ctaBrowse}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/register/seeker">{fa.howItWorks.ctaSeeker}</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/register/employer">{fa.howItWorks.ctaEmployer}</Link>
        </Button>
      </section>
    </div>
  )
}
