import Link from "next/link"

import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

type LegalSection = {
  title: string
  body: string
}

type LegalPageContentProps = {
  badge: string
  title: string
  description: string
  updated: string
  sections: readonly LegalSection[]
}

export function LegalPageContent({
  badge,
  title,
  description,
  updated,
  sections,
}: LegalPageContentProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 pb-4">
      <PageHero badge={badge} description={description} gradientTitle title={title} />

      <p className="text-xs text-muted-foreground">{updated}</p>

      <div className="space-y-4">
        {sections.map((section) => (
          <section key={section.title} className="surface-card space-y-3 p-6">
            <h2 className="text-base font-semibold text-primary">{section.title}</h2>
            <p className="text-sm leading-7 text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        <Link className="text-primary hover:underline" href="/contact">
          {fa.contact.title}
        </Link>
      </p>
    </div>
  )
}
