"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { FaqAccordion } from "@/components/marketing/faq-accordion"
import { fa } from "@/lib/i18n/fa"

const TEASER_COUNT = 3

export function FaqTeaser() {
  const items = fa.footer.faqItems.slice(0, TEASER_COUNT)

  return (
    <section className="rounded-2xl bg-slate-900 px-6 py-12 text-white sm:px-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold md:text-2xl">{fa.footer.faqTitle}</h2>
          <Link
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-200 transition-colors hover:text-white"
            href="/faq"
          >
            {fa.footer.viewAllFaq}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <FaqAccordion items={items} variant="dark" />
      </div>
    </section>
  )
}
