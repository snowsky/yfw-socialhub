import axios from 'axios'
import type { ConnectedAccount } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const accountsApi = {
  list: async (): Promise<ConnectedAccount[]> => {
    const { data } = await api.get<ConnectedAccount[]>('/accounts')
    return data
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`/accounts/${id}`)
  },
  connectUrl: (platform: string, popup = false) => `/api/accounts/${platform}/connect${popup ? '?popup=true' : ''}`,
}
