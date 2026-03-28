import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { postsApi } from '../api/posts'
import type { PostCreate, PostUpdate, PostFilters } from '../types'

export const QUERY_KEYS = {
  posts: (filters?: PostFilters) => ['posts', filters] as const,
  post: (id: number) => ['posts', id] as const,
  stats: () => ['stats'] as const,
}

export function usePosts(filters: PostFilters = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.posts(filters),
    queryFn: () => postsApi.list(filters),
  })
}

export function usePost(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.post(id),
    queryFn: () => postsApi.get(id),
    enabled: !!id,
  })
}

export function useStats() {
  return useQuery({
    queryKey: QUERY_KEYS.stats(),
    queryFn: postsApi.stats,
  })
}

export function useCreatePost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (post: PostCreate) => postsApi.create(post),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useUpdatePost(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (post: PostUpdate) => postsApi.update(id, post),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.post(id) })
      qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useUpdateAnyPost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, post }: { id: number; post: PostUpdate }) => postsApi.update(id, post),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.post(variables.id) })
      qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeletePost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => postsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}
