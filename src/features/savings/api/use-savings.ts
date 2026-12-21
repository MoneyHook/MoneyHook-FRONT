import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/shared/api/api-error'
import type { V1SavingsInput } from '@/shared/api/generated/model'
import {
  createV1Savings,
  deleteV1Savings,
  getListV1SavingsQueryKey,
  listV1Savings,
  updateV1Savings,
} from '@/shared/api/generated/savings/savings'

type Change =
  { id?: string; input: V1SavingsInput } | { id: string; input?: never }

export function useSavings(uid: string) {
  const client = useQueryClient()
  const queryKey = [...getListV1SavingsQueryKey(), uid]
  const query = useQuery({
    queryKey,
    staleTime: 0,
    refetchOnMount: 'always',
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const result = await listV1Savings({ signal })
      if (result.status !== 200)
        throw new Error('貯金メモを取得できませんでした')
      return result.data
    },
  })
  const refresh = () => client.invalidateQueries({ queryKey })
  const mutation = useMutation({
    mutationFn: async ({ id, input }: Change) => {
      if (!input) await deleteV1Savings(id)
      else if (id) await updateV1Savings(id, input)
      else await createV1Savings(input)
    },
    onSuccess: refresh,
    onError: (error) => {
      if (error instanceof ApiError && [404, 409].includes(error.status))
        return refresh()
    },
  })
  return { query, mutation }
}
