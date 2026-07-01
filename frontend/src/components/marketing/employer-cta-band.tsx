import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export function EmployerCtaBand() {
  return (
    <section className="rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 sm:flex-row sm:text-start">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
            <FileText aria-hidden="true" className="size-7" />
          </span>
          <div className="space-y-1 text-center sm:text-start">
            <h2 className="text-lg font-bold md:text-xl">{fa.landing.employerBandTitle}</h2>
            <p className="text-sm text-primary-foreground/90 md:text-base">
              {fa.landing.employerBandDescription}
            </p>
          </div>
        </div>
        <Button
          asChild
          className="min-h-11 shrink-0 border-primary-foreground bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          size="lg"
          variant="outline"
        >
          <Link href="/register/employer">
            {fa.landing.employerBandCta}
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
