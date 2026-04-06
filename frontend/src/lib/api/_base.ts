import { recordPublicUsage } from '../publicUsage'

/**
 * Base API request helper.
 *
 * All paths are relative to /api/v1 — nginx proxies them to the backend.
 * The Authorization header is forwarded automatically when the browser
 * has a token stored (set by the main YFW app in localStorage/cookie).
 */

const BASE = '/api/v1'

export async function apiRequest<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('token')
  const method = (init.method || 'GET').toUpperCase()

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText)
    throw new Error(`API error ${response.status}: ${text}`)
  }

  if (response.status === 204) {
    if (path.startsWith('/socialhub/') && method !== 'GET') {
      recordPublicUsage(`${method} ${path}`)
    }
    return undefined as T
  }

  const result = await response.json() as T

  if (path.startsWith('/socialhub/') && method !== 'GET') {
    recordPublicUsage(`${method} ${path}`)
  }

  return result
}
