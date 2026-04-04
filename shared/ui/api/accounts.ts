import { apiRequest } from '@/lib/api/_base'
import type { ConnectedAccount } from '../types'

export const accountsApi = {
  list: (): Promise<ConnectedAccount[]> => 
    apiRequest('/socialhub/accounts'),
  remove: (id: number): Promise<void> =>
    apiRequest(`/socialhub/accounts/${id}`, { method: 'DELETE' }),
  connectUrl: (platform: string, popup = false) => `/api/v1/socialhub/accounts/${platform}/connect${popup ? '?popup=true' : ''}`,
}
