import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { publishApi } from '../api/publish'

export const PUBLISH_QUERY_KEYS = {
  publications: (postId: number) => ['publications', postId] as const,
}

export function usePublications(postId: number) {
  return useQuery({
    queryKey: PUBLISH_QUERY_KEYS.publications(postId),
    queryFn: () => publishApi.list(postId),
    enabled: !!postId,
  })
}

export function usePublishPost(postId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (connectedAccountId: number) => publishApi.publish(postId, connectedAccountId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      qc.invalidateQueries({ queryKey: PUBLISH_QUERY_KEYS.publications(postId) })
      qc.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}
