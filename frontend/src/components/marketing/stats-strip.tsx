import { fa } from "@/lib/i18n/fa"

export function StatsStrip() {
  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {fa.landing.stats.map((stat) => (
        <div
          key={stat.label}
          className="surface-card flex flex-col items-center justify-center px-4 py-6 text-center"
        >
          <p className="text-2xl font-bold text-primary">{stat.value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </section>
  )
}
