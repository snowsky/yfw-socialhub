import axios from 'axios'
import type { PostPublication } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const publishApi = {
  publish: async (postId: number, connectedAccountId: number): Promise<PostPublication> => {
    const { data } = await api.post<PostPublication>(`/posts/${postId}/publish`, {
      connected_account_id: connectedAccountId,
    })
    return data
  },
  list: async (postId: number): Promise<PostPublication[]> => {
    const { data } = await api.get<PostPublication[]>(`/posts/${postId}/publications`)
    return data
  },
}
