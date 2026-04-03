import axios from 'axios'
import type { Post, PostCreate, PostUpdate, StatsResponse, PostFilters } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const postsApi = {
  list: async (filters: PostFilters = {}): Promise<Post[]> => {
    const params: Record<string, string> = {}
    if (filters.platform) params.platform = filters.platform
    if (filters.status) params.status = filters.status
    if (filters.tag) params.tag = filters.tag
    if (filters.search) params.search = filters.search
    const { data } = await api.get<Post[]>('/posts', { params })
    return data
  },

  get: async (id: number): Promise<Post> => {
    const { data } = await api.get<Post>(`/posts/${id}`)
    return data
  },

  create: async (post: PostCreate): Promise<Post> => {
    const { data } = await api.post<Post>('/posts', post)
    return data
  },

  update: async (id: number, post: PostUpdate): Promise<Post> => {
    const { data } = await api.put<Post>(`/posts/${id}`, post)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/posts/${id}`)
  },

  stats: async (): Promise<StatsResponse> => {
    const { data } = await api.get<StatsResponse>('/stats')
    return data
  },
}
