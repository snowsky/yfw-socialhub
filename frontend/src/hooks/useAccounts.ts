import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountsApi } from '../api/accounts'

export const ACCOUNT_QUERY_KEYS = {
  all: ['accounts'] as const,
}

export function useAccounts() {
  return useQuery({
    queryKey: ACCOUNT_QUERY_KEYS.all,
    queryFn: accountsApi.list,
  })
}

export function useDeleteAccount() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => accountsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEYS.all })
    },
  })
}
