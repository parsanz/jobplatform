import { Suspense } from "react"

import { EmployerCtaBand } from "@/components/marketing/employer-cta-band"
import { FaqTeaser } from "@/components/marketing/faq-teaser"
import { FeaturedJobsTeaser } from "@/components/marketing/featured-jobs-teaser"
import { HowItWorksSteps } from "@/components/marketing/how-it-works-steps"
import { LandingSearchHero } from "@/components/marketing/landing-search-hero"
import { fa } from "@/lib/i18n/fa"

export default function Home() {
  return (
    <div className="flex flex-1 flex-col gap-10 pb-4">
      <LandingSearchHero />
      <Suspense
        fallback={
          <section className="surface-card p-8 text-center text-sm text-muted-foreground">
            {fa.jobs.loading}
          </section>
        }
      >
        <FeaturedJobsTeaser />
      </Suspense>
      <EmployerCtaBand />
      <HowItWorksSteps
        showFullGuideLink
        steps={fa.landing.steps}
        subtitle={fa.landing.howItWorksSubtitle}
        title={fa.landing.howItWorksTitle}
      />
      <FaqTeaser />
    </div>
  )
}
