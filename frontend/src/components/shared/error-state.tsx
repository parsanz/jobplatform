import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"

type ErrorStateProps = {
  title?: string
  description: string
  retryLabel?: string
  onRetry?: () => void
}

export function ErrorState({
  title = fa.states.errorTitle,
  description,
  retryLabel = fa.states.retry,
  onRetry,
}: ErrorStateProps) {
  return (
    <section className="flex w-full flex-col items-center rounded-2xl border border-destructive/25 bg-gradient-to-b from-card to-destructive/5 px-6 py-12 text-center shadow-md shadow-destructive/10">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10">
        <AlertCircle className="size-7 text-destructive" aria-hidden="true" />
      </span>
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {onRetry ? (
        <Button className="mt-6" variant="outline" onClick={onRetry} type="button">
          {retryLabel}
        </Button>
      ) : null}
    </section>
  )
}
