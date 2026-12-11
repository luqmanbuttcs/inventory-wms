import { useContext } from 'react'
import { EnvironmentContext } from '@/context/EnvironmentContext'

/** Access the selected environment. Must be used inside <EnvironmentProvider>. */
export function useEnvironment() {
  const context = useContext(EnvironmentContext)
  if (!context) throw new Error('useEnvironment must be used inside <EnvironmentProvider>')
  return context
}
