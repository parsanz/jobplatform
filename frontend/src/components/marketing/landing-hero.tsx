import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export function LandingHero() {
  return (
    <section className="page-hero relative overflow-hidden rounded-2xl px-6 py-10 shadow-md shadow-primary/10 md:px-10 md:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-20 -top-20 size-64 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 end-0 size-72 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-3xl space-y-6 text-center">
        <p className="inline-flex rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-primary">
          {fa.landing.badge}
        </p>
        <h1 className="text-3xl font-bold brand-gradient-text md:text-4xl lg:text-5xl">
          {fa.landing.title}
        </h1>
        <p className="text-sm leading-7 text-muted-foreground md:text-base">{fa.landing.subtitle}</p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild className="min-h-11 px-6" size="lg">
            <Link href="/jobs">
              {fa.landing.ctaBrowse}
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </Button>
          <Button asChild className="min-h-11 px-6" size="lg" variant="outline">
            <Link href="/register/seeker">{fa.landing.ctaSeeker}</Link>
          </Button>
          <Button asChild className="min-h-11 px-6" size="lg" variant="secondary">
            <Link href="/register/employer">{fa.landing.ctaEmployer}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
