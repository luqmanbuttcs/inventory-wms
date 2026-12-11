import { useContext } from 'react'
import { RegistrationContext } from './RegistrationContext'

/** Access the registration draft. Must be used inside <RegistrationProvider>. */
export function useRegistration() {
  const context = useContext(RegistrationContext)
  if (!context) throw new Error('useRegistration must be used inside <RegistrationProvider>')
  return context
}
