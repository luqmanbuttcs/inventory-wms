import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/config/app'
import { authService } from '@/services/authService'
import type { AuthSession } from '@/types/auth'
import { AuthContext } from './AuthContext'

/**
 * Keeps track of who is signed in.
 *
 * - "Remember me" sessions are saved in localStorage (survive closing the browser).
 * - Normal sessions are saved in sessionStorage (cleared when the tab closes).
 * - Expired or broken sessions are ignored when the app starts.
 *
 * Note: this only controls what the UI shows. The backend must still check
 * permissions on every request.
 */

function loadSavedSession(): AuthSession | null {
  const raw = localStorage.getItem(STORAGE_KEYS.session) ?? sessionStorage.getItem(STORAGE_KEYS.session)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as AuthSession
    const isExpired = new Date(session.expiresAt).getTime() < Date.now()
    if (isExpired || !session.user || !session.token) {
      clearSavedSession()
      return null
    }
    return session
  } catch {
    clearSavedSession()
    return null
  }
}

function clearSavedSession() {
  localStorage.removeItem(STORAGE_KEYS.session)
  sessionStorage.removeItem(STORAGE_KEYS.session)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(loadSavedSession)

  const startSession = useCallback((newSession: AuthSession, remember: boolean) => {
    clearSavedSession()
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(STORAGE_KEYS.session, JSON.stringify(newSession))
    setSession(newSession)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      // Always clear the local session, even if the server call fails.
      clearSavedSession()
      setSession(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: session !== null,
      startSession,
      logout,
    }),
    [session, startSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
