import { cn } from "@/lib/utils"

type FlatPageHeaderProps = {
  badge?: string
  title: string
  description?: string
  className?: string
}

export function FlatPageHeader({ badge, title, description, className }: FlatPageHeaderProps) {
  return (
    <header className={cn("space-y-1 rounded-xl bg-muted/40 px-6 py-8", className)}>
      {badge ? <p className="text-sm font-medium text-primary">{badge}</p> : null}
      <h1 className="text-2xl font-bold text-primary sm:text-3xl">{title}</h1>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </header>
  )
}
