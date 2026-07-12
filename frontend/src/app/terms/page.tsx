import type { Metadata } from "next"

import { LegalPageContent } from "@/components/marketing/legal-page-content"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.terms.title} | ${fa.app.name}`,
  description: fa.terms.description,
}

export default function TermsPage() {
  return (
    <LegalPageContent
      badge={fa.terms.badge}
      description={fa.terms.description}
      sections={fa.terms.sections}
      title={fa.terms.title}
      updated={fa.terms.updated}
    />
  )
}
