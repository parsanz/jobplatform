import { CompanyProfileForm } from "@/components/employer/company-profile-form"
import { PageHero } from "@/components/layout/page-hero"
import { fa } from "@/lib/i18n/fa"

export default function EmployerCompanyPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHero
        badge={fa.employerCompany.badge}
        description={fa.employerCompany.description}
        title={fa.employerCompany.title}
      />
      <CompanyProfileForm />
    </div>
  )
}
