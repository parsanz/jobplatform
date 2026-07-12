import type { Metadata } from "next"

import { CompanyPublicProfile } from "@/components/companies/company-public-profile"
import { fa } from "@/lib/i18n/fa"

type CompanyPageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: CompanyPageProps): Promise<Metadata> {
  await params
  return {
    title: `${fa.companyPublic.badge} | ${fa.app.name}`,
    description: fa.companyPublic.openJobsTitle,
  }
}

export default async function CompanyPage({ params }: CompanyPageProps) {
  const { id } = await params

  return <CompanyPublicProfile companyId={id} />
}
