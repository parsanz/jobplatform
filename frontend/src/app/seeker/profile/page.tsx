import { PageHero } from "@/components/layout/page-hero"
import { SeekerProfileForm } from "@/components/seeker/seeker-profile-form"
import { fa } from "@/lib/i18n/fa"

export default function SeekerProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHero
        badge={fa.profile.badge}
        description={fa.profile.description}
        title={fa.profile.title}
      />
      <SeekerProfileForm />
    </div>
  )
}
