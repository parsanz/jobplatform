import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHero } from "@/components/layout/page-hero"
import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.about.title} | ${fa.app.name}`,
  description: fa.about.description,
}

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-8 pb-4">
      <PageHero
        badge={fa.about.badge}
        description={fa.about.description}
        gradientTitle
        title={fa.about.title}
      />

      <section className="surface-card space-y-4 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-primary">{fa.about.missionTitle}</h2>
        <p className="text-sm leading-7 text-muted-foreground md:text-base">{fa.about.missionBody}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-primary">{fa.about.valuesTitle}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {fa.about.values.map((value) => (
            <article key={value.title} className="surface-card space-y-2 p-5">
              <h3 className="font-semibold text-foreground">{value.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href="/jobs">
            {fa.about.ctaBrowse}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/how-it-works">{fa.about.ctaHowItWorks}</Link>
        </Button>
      </section>
    </div>
  )
}
