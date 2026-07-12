import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type EmptyStateProps = {
  title: string
  description: string
  ctaLabel?: string
  onCtaClick?: () => void
  ctaHref?: string
  Icon?: LucideIcon
}

export function EmptyState({
  title,
  description,
  ctaLabel,
  onCtaClick,
  ctaHref,
  Icon,
}: EmptyStateProps) {
  const shouldRenderCta = Boolean(ctaLabel && (onCtaClick || ctaHref))

  return (
    <section className="flex w-full flex-col items-center justify-center rounded-2xl border border-primary/15 bg-gradient-to-b from-card to-secondary/50 px-6 py-12 text-center shadow-md shadow-primary/5">
      {Icon ? (
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-highlight">
          <Icon className="size-7 text-primary" aria-hidden="true" />
        </span>
      ) : null}
      <h2 className="text-xl font-semibold text-primary">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {shouldRenderCta && ctaHref ? (
        <Button asChild className="mt-6">
          <Link href={ctaHref}>{ctaLabel}</Link>
        </Button>
      ) : null}
      {shouldRenderCta && onCtaClick && !ctaHref ? (
        <Button className="mt-6" onClick={onCtaClick} type="button">
          {ctaLabel}
        </Button>
      ) : null}
    </section>
  )
}
