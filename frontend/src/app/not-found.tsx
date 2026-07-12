import Link from "next/link"
import { FileQuestion } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-16">
      <section className="flex max-w-md flex-col items-center rounded-2xl border border-primary/15 bg-gradient-to-b from-card to-secondary/50 px-8 py-12 text-center shadow-md shadow-primary/5">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-highlight">
          <FileQuestion aria-hidden="true" className="size-7 text-primary" />
        </span>
        <h1 className="text-2xl font-bold text-primary">{fa.notFound.title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{fa.notFound.description}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">{fa.notFound.ctaHome}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/jobs">{fa.notFound.ctaJobs}</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
