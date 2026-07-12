import type { Metadata } from "next"

import { LegalPageContent } from "@/components/marketing/legal-page-content"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.privacy.title} | ${fa.app.name}`,
  description: fa.privacy.description,
}

export default function PrivacyPage() {
  return (
    <LegalPageContent
      badge={fa.privacy.badge}
      description={fa.privacy.description}
      sections={fa.privacy.sections}
      title={fa.privacy.title}
      updated={fa.privacy.updated}
    />
  )
}
