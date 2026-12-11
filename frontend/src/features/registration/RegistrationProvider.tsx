import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/config/app'
import type { CompanyProfileStep, CompanyRegistrationResult, OperationsStep } from '@/types/registration'
import { RegistrationContext, type RegistrationDraft } from './RegistrationContext'

/**
 * Keeps the registration answers while the user moves between steps.
 *
 * The draft is also copied to sessionStorage, so going Back, Edit, or even
 * refreshing the page never loses what was typed. It is cleared after a
 * successful submission.
 */

const EMPTY_DRAFT: RegistrationDraft = { profile: null, operations: null }

/** Read JSON from sessionStorage, falling back if it is missing or broken. */
function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeStored(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full (e.g. a large logo). The draft still lives in memory, so we carry on.
  }
}

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<RegistrationDraft>(() => readStored(STORAGE_KEYS.registrationDraft, EMPTY_DRAFT))
  const [result, setResult] = useState<CompanyRegistrationResult | null>(() =>
    readStored(STORAGE_KEYS.registrationResult, null),
  )

  const updateDraft = useCallback((changes: Partial<RegistrationDraft>) => {
    setDraft((current) => {
      const next = { ...current, ...changes }
      writeStored(STORAGE_KEYS.registrationDraft, next)
      return next
    })
  }, [])

  const saveProfile = useCallback((profile: CompanyProfileStep) => updateDraft({ profile }), [updateDraft])
  const saveOperations = useCallback((operations: OperationsStep) => updateDraft({ operations }), [updateDraft])

  const completeRegistration = useCallback((newResult: CompanyRegistrationResult) => {
    setResult(newResult)
    writeStored(STORAGE_KEYS.registrationResult, newResult)
    setDraft(EMPTY_DRAFT)
    sessionStorage.removeItem(STORAGE_KEYS.registrationDraft)
  }, [])

  const startNewRegistration = useCallback(() => {
    setDraft(EMPTY_DRAFT)
    setResult(null)
    sessionStorage.removeItem(STORAGE_KEYS.registrationDraft)
    sessionStorage.removeItem(STORAGE_KEYS.registrationResult)
  }, [])

  const value = useMemo(
    () => ({ draft, result, saveProfile, saveOperations, completeRegistration, startNewRegistration }),
    [draft, result, saveProfile, saveOperations, completeRegistration, startNewRegistration],
  )

  return <RegistrationContext.Provider value={value}>{children}</RegistrationContext.Provider>
}
