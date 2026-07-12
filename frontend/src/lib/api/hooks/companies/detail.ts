import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { PublicCompany } from "@/lib/validations/public-jobs"

export async function fetchCompany(companyId: string) {
  const response = await apiClient.get<PublicCompany>(`/companies/${companyId}/`)
  return response.data
}

export function useCompanyDetail(companyId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.companies.detail(companyId),
    queryFn: () => fetchCompany(companyId),
    enabled: options?.enabled ?? Boolean(companyId),
  })
}
