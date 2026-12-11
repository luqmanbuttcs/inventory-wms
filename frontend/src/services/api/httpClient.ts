import { STORAGE_KEYS } from '@/config/app'
import { ENVIRONMENTS } from '@/config/environments'
import { getStoredEnvironment } from '@/utils/environmentStorage'
import { ApiError } from './apiError'

/**
 * The single place that talks to the real backend with fetch().
 * Services call `http.get(...)` / `http.post(...)` and never build URLs themselves.
 *
 * - The base URL comes from the selected environment's fixed config
 *   (never from the address bar).
 * - The auth token from the saved session is sent automatically.
 *
 * Not used while USE_MOCK_API is true.
 */
function getBaseUrl(): string {
  const environment = getStoredEnvironment() ?? 'production'
  return ENVIRONMENTS[environment].apiBaseUrl
}

function getAuthToken(): string | null {
  const raw = localStorage.getItem(STORAGE_KEYS.session) ?? sessionStorage.getItem(STORAGE_KEYS.session)
  if (!raw) return null
  try {
    return (JSON.parse(raw) as { token?: string }).token ?? null
  } catch {
    return null
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getAuthToken()
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    // NestJS returns errors as { message: string | string[] }
    const data = (await response.json().catch(() => ({}))) as { message?: string | string[] }
    const message = Array.isArray(data.message) ? data.message.join(', ') : data.message
    throw new ApiError(message ?? `Request failed (${response.status})`, response.status)
  }

  return (await response.json()) as T
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}
