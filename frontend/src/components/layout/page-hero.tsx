import { cn } from "@/lib/utils"

type PageHeroProps = {
  badge?: string
  title: string
  description?: string
  className?: string
  gradientTitle?: boolean
}

export function PageHero({
  badge,
  title,
  description,
  className,
  gradientTitle = false,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "page-hero relative overflow-hidden rounded-2xl px-6 py-8 shadow-md shadow-primary/10 md:py-10",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-16 -top-16 size-48 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 end-0 size-56 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="relative">
        {badge ? (
          <p className="mb-2 inline-flex rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-primary">
            {badge}
          </p>
        ) : null}
        <h1
          className={cn(
            "text-2xl font-bold md:text-3xl",
            gradientTitle ? "brand-gradient-text" : "text-primary"
          )}
        >
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  )
}
