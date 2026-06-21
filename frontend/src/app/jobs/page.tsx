import { Briefcase, Search } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { EmptyState } from "@/components/shared/empty-state";
import { fa } from "@/lib/i18n/fa";

export default function JobsPage() {
  return (
    <div className="grid w-full gap-6">
      <PageHero
        badge={fa.jobs.badge}
        description={fa.jobs.subtitle}
        gradientTitle
        title={fa.jobs.title}
      />

      <section className="surface-card flex flex-wrap items-center gap-3 p-4">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-primary/15 bg-highlight/50 px-3 py-2 text-sm text-muted-foreground">
          <Search className="size-4 text-primary" aria-hidden="true" />
          {fa.jobs.filtersPlaceholder}
        </div>
      </section>

      <EmptyState
        description={fa.jobs.emptyDescription}
        Icon={Briefcase}
        title={fa.jobs.emptyTitle}
      />
    </div>
  );
}
