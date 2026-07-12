import type { Metadata } from "next"

import { ContactForm } from "@/components/contact/contact-form"
import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

export const metadata: Metadata = {
  title: `${fa.contact.title} | ${fa.app.name}`,
  description: fa.contact.description,
}

export default function ContactPage() {
  return (
    <div className="flex flex-col gap-8 pb-4">
      <PageHero
        badge={fa.contact.badge}
        description={fa.contact.description}
        gradientTitle
        title={fa.contact.title}
      />
      <ContactForm />
    </div>
  )
}
