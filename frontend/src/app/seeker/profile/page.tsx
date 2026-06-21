"use client"

import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"
import { useAuthStore } from "@/stores/auth-store"

export default function SeekerProfilePage() {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="flex flex-col gap-4">
      <PageHero
        badge={fa.profile.badge}
        description={fa.profile.description}
        title={fa.profile.title}
      />
      {user ? (
        <section className="surface-card p-5">
          <p className="text-sm text-muted-foreground">ایمیل حساب</p>
          <p className="mt-1 text-base font-medium text-primary" dir="ltr">
            {user.email}
          </p>
        </section>
      ) : null}
    </div>
  )
}
