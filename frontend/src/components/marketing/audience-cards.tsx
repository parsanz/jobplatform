import Link from "next/link"
import { ArrowLeft, Building2, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export function AudienceCards() {
  return (
    <section className="space-y-6">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold text-primary md:text-2xl">{fa.landing.audienceTitle}</h2>
        <p className="text-sm text-muted-foreground">{fa.landing.audienceSubtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="surface-card flex flex-col gap-4 p-6">
          <span className="flex size-12 items-center justify-center rounded-xl bg-highlight">
            <UserRound aria-hidden="true" className="size-6 text-primary" />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-primary">{fa.landing.seekerCardTitle}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{fa.landing.seekerCardDescription}</p>
          </div>
          <Button asChild className="mt-auto w-fit">
            <Link href="/register/seeker">
              {fa.landing.seekerCardCta}
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </article>

        <article className="surface-card flex flex-col gap-4 p-6">
          <span className="flex size-12 items-center justify-center rounded-xl bg-highlight">
            <Building2 aria-hidden="true" className="size-6 text-primary" />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-primary">{fa.landing.employerCardTitle}</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              {fa.landing.employerCardDescription}
            </p>
          </div>
          <Button asChild className="mt-auto w-fit" variant="secondary">
            <Link href="/register/employer">
              {fa.landing.employerCardCta}
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </article>
      </div>
    </section>
  )
}
