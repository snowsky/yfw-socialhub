import { apiRequest } from '@/lib/api/_base'
import type { Post, PostCreate, PostUpdate, StatsResponse, PostFilters } from '../types'

export const postsApi = {
  list: (filters: PostFilters = {}): Promise<Post[]> => {
    const searchParams = new URLSearchParams()
    if (filters.platform) searchParams.set('platform', filters.platform)
    if (filters.status) searchParams.set('status', filters.status)
    if (filters.tag) searchParams.set('tag', filters.tag)
    if (filters.search) searchParams.set('search', filters.search)
    
    const query = searchParams.toString()
    return apiRequest(`/socialhub/posts${query ? `?${query}` : ''}`)
  },

  get: (id: number): Promise<Post> => 
    apiRequest(`/socialhub/posts/${id}`),

  create: (post: PostCreate): Promise<Post> =>
    apiRequest('/socialhub/posts', { method: 'POST', body: JSON.stringify(post) }),

  update: (id: number, post: PostUpdate): Promise<Post> =>
    apiRequest(`/socialhub/posts/${id}`, { method: 'PUT', body: JSON.stringify(post) }),

  delete: (id: number): Promise<void> =>
    apiRequest(`/socialhub/posts/${id}`, { method: 'DELETE' }),

  stats: (): Promise<StatsResponse> =>
    apiRequest('/socialhub/stats'),
}
