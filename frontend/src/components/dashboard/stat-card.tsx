import { cn } from "@/lib/utils"

type StatCardProps = {
  label: string
  value: number | string
  className?: string
}

export function StatCard({ label, value, className }: StatCardProps) {
  return (
    <article className={cn("surface-card flex flex-col gap-2 p-5", className)}>
      <p className="text-2xl font-bold text-primary">
        {typeof value === "number" ? value.toLocaleString("fa-IR") : value}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </article>
  )
}
