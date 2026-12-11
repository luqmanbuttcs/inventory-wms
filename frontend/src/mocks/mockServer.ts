import { STORAGE_KEYS } from '@/config/app'
import { ApiError } from '@/services/api/apiError'
import type { PagedResult } from '@/types/api'
import type { AuthSession } from '@/types/auth'
import type { PermissionAction, PermissionModule } from '@/types/permissions'

/**
 * Small helpers that make mock services behave like a real backend.
 */

/** Wait for a short, realistic time before answering (default 600 ms). */
export function simulateNetworkDelay(milliseconds = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

/** Create a random id with a prefix, e.g. createId('tok') -> "tok_k3j9x2...". */
export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}`
}

/** A stable number from a string, used instead of Math.random() so seed data never changes. */
export function hashOf(text: string): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** True when any of the given values contains the search text (case-insensitive). */
export function matchesSearch(search: string | undefined, ...values: Array<string | undefined>): boolean {
  const term = search?.trim().toLowerCase()
  if (!term) return true
  return values.some((value) => value?.toLowerCase().includes(term))
}

/** Cut one page out of a full list, the way a real API would. */
export function paginate<T>(items: T[], page: number, pageSize: number): PagedResult<T> {
  const start = (page - 1) * pageSize
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize }
}

/** The signed-in session, as the real backend would read it from the token. */
export function readSession(): AuthSession | null {
  const raw = localStorage.getItem(STORAGE_KEYS.session) ?? sessionStorage.getItem(STORAGE_KEYS.session)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

/** Name recorded in activity logs for changes made by the signed-in user. */
export function currentActorName(): string {
  return readSession()?.user.fullName ?? 'System'
}

export function currentUserId(): string | undefined {
  return readSession()?.user.id
}

/**
 * The mock backend checks permissions too, exactly like the real one must.
 * Hiding a button is not security: this check is.
 */
export function hasPermission(module: PermissionModule, action: PermissionAction): boolean {
  return readSession()?.user.permissions?.[module]?.includes(action) ?? false
}

export function requirePermission(module: PermissionModule, action: PermissionAction): void {
  if (!hasPermission(module, action)) {
    throw new ApiError('You do not have permission to perform this action.', 403, 'FORBIDDEN')
  }
}
