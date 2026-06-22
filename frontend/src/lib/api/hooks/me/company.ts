import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import type { CompanyProfile, CompanyProfileValues } from "@/lib/validations/company-profile"

export async function fetchMeCompany() {
  const response = await apiClient.get<CompanyProfile>("/me/company/")
  return response.data
}

export async function updateMeCompany(values: CompanyProfileValues) {
  const response = await apiClient.patch<CompanyProfile>("/me/company/", values)
  return response.data
}

export function useMeCompanyQuery() {
  return useQuery({
    queryKey: queryKeys.me.company(),
    queryFn: fetchMeCompany,
  })
}

export function useUpdateMeCompanyMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateMeCompany,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me.company(), data)
    },
  })
}
