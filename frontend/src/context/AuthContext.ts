import { createContext } from 'react'
import type { AuthSession, AuthUser } from '@/types/auth'

/**
 * Shape of the auth context. The state lives in AuthProvider.tsx;
 * components read it with the useAuth() hook.
 */
export interface AuthContextValue {
  session: AuthSession | null
  user: AuthUser | null
  isAuthenticated: boolean
  /** Save a session returned by authService after a successful login. */
  startSession: (session: AuthSession, remember: boolean) => void
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
