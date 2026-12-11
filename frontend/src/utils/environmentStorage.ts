import { STORAGE_KEYS } from '@/config/app'
import { isEnvironmentId } from '@/config/environments'
import type { EnvironmentId } from '@/types/environment'

/**
 * Reads and writes the chosen environment in sessionStorage.
 * sessionStorage is cleared when the browser tab closes, so a new visit always
 * starts by choosing an environment again.
 *
 * Anything stored that is not a known environment id is ignored.
 */
export function getStoredEnvironment(): EnvironmentId | null {
  const value = sessionStorage.getItem(STORAGE_KEYS.environment)
  return isEnvironmentId(value) ? value : null
}

export function saveEnvironment(environment: EnvironmentId): void {
  sessionStorage.setItem(STORAGE_KEYS.environment, environment)
}

export function clearStoredEnvironment(): void {
  sessionStorage.removeItem(STORAGE_KEYS.environment)
}
