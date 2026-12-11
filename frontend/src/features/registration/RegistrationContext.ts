import { createContext } from 'react'
import type { CompanyProfileStep, CompanyRegistrationResult, OperationsStep } from '@/types/registration'

/**
 * Shape of the registration context. The state lives in RegistrationProvider.tsx;
 * the step pages read it with the useRegistration() hook.
 */
export interface RegistrationDraft {
  profile: CompanyProfileStep | null
  operations: OperationsStep | null
}

export interface RegistrationContextValue {
  draft: RegistrationDraft
  /** Result of the last successful submission (shown on the success screen). */
  result: CompanyRegistrationResult | null
  saveProfile: (profile: CompanyProfileStep) => void
  saveOperations: (operations: OperationsStep) => void
  completeRegistration: (result: CompanyRegistrationResult) => void
  startNewRegistration: () => void
}

export const RegistrationContext = createContext<RegistrationContextValue | null>(null)
