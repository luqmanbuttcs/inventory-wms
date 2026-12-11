import { useContext } from 'react'
import { AuthContext } from '@/context/AuthContext'

/** Access the signed-in user and login/logout actions. Must be used inside <AuthProvider>. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
