import { Briefcase } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHero } from "@/components/layout/page-hero";
import { fa } from "@/lib/i18n/fa";

export default function Home() {
  return (
    <div className="grid w-full gap-6">
      <PageHero
        badge={fa.home.badge}
        description={fa.home.subtitle}
        gradientTitle
        title={fa.home.title}
      />

      <EmptyState
        description={fa.home.emptyDescription}
        Icon={Briefcase}
        title={fa.home.emptyTitle}
        ctaLabel={fa.home.emptyCta}
      />

      <ErrorState description={fa.home.errorDescription} />
    </div>
  );
}
