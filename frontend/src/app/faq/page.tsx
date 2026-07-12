import type { Metadata } from "next"
import { Mail } from "lucide-react"

import { FaqAccordion } from "@/components/marketing/faq-accordion"
import { PageHero } from "@/components/layout/page-hero"
import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.faq.title} | ${fa.app.name}`,
  description: fa.faq.description,
}

export default function FaqPage() {
  return (
    <div className="flex flex-col gap-8 pb-4">
      <PageHero
        badge={fa.faq.badge}
        description={fa.faq.description}
        gradientTitle
        title={fa.faq.title}
      />

      <FaqAccordion items={fa.faq.items} />

      <section className="surface-card flex flex-col items-center gap-3 p-6 text-center">
        <p className="text-sm text-muted-foreground">{fa.faq.contactHint}</p>
        <Button asChild variant="outline">
          <a href="mailto:support@jobino.ir">
            <Mail aria-hidden="true" className="size-4" />
            {fa.faq.contactCta}
          </a>
        </Button>
      </section>
    </div>
  )
}
