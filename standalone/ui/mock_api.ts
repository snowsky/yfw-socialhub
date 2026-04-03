/**
 * Mock apiRequest for standalone mode.
 * Provides a simple fetch wrapper that mimics the host's apiRequest utility.
 */
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const baseURL = '/api/v1';
  const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(errorData.detail || `Error: ${response.status}`);
  }

  if (response.status === 204) return {} as T;
  return response.json();
}
