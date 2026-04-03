import { apiRequest } from '@/lib/api/_base'
import type { PostPublication } from '../types'

export const publishApi = {
  publish: (postId: number, connectedAccountId: number): Promise<PostPublication> =>
    apiRequest(`/socialhub/posts/${postId}/publish`, {
      method: 'POST',
      body: JSON.stringify({ connected_account_id: connectedAccountId }),
    }),
  list: (postId: number): Promise<PostPublication[]> =>
    apiRequest(`/socialhub/posts/${postId}/publications`),
}
