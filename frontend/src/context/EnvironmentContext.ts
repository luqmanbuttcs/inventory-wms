import { createContext } from 'react'
import type { EnvironmentConfig, EnvironmentId } from '@/types/environment'

/**
 * Shape of the environment context. The state lives in EnvironmentProvider.tsx;
 * components read it with the useEnvironment() hook.
 */
export interface EnvironmentContextValue {
  /** null until the user picks an environment. */
  environment: EnvironmentConfig | null
  selectEnvironment: (id: EnvironmentId) => void
  clearEnvironment: () => void
}

export const EnvironmentContext = createContext<EnvironmentContextValue | null>(null)
