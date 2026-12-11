import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ENVIRONMENTS } from '@/config/environments'
import type { EnvironmentId } from '@/types/environment'
import { clearStoredEnvironment, getStoredEnvironment, saveEnvironment } from '@/utils/environmentStorage'
import { EnvironmentContext } from './EnvironmentContext'

/**
 * Holds the environment (Sandbox or Production) chosen for this browser session.
 * Read it in any component with the useEnvironment() hook.
 */

export function EnvironmentProvider({ children }: { children: ReactNode }) {
  // Start from the value saved earlier in this tab (already validated by getStoredEnvironment).
  const [environmentId, setEnvironmentId] = useState<EnvironmentId | null>(getStoredEnvironment)

  const selectEnvironment = useCallback((id: EnvironmentId) => {
    saveEnvironment(id)
    setEnvironmentId(id)
  }, [])

  const clearEnvironment = useCallback(() => {
    clearStoredEnvironment()
    setEnvironmentId(null)
  }, [])

  const value = useMemo(
    () => ({
      environment: environmentId ? ENVIRONMENTS[environmentId] : null,
      selectEnvironment,
      clearEnvironment,
    }),
    [environmentId, selectEnvironment, clearEnvironment],
  )

  return <EnvironmentContext.Provider value={value}>{children}</EnvironmentContext.Provider>
}
