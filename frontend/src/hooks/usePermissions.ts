import { useCallback } from 'react'
import type { PermissionAction, PermissionModule } from '@/types/permissions'
import { useAuth } from './useAuth'

/**
 * Asks "may the signed-in user do this?" so screens can hide buttons:
 *
 *   const { can } = usePermissions()
 *   {can('companies', 'create') && <Button>Add Company</Button>}
 *
 * This only hides UI. The backend checks the same permission on every request.
 */
export function usePermissions() {
  const { user } = useAuth()
  const permissions = user?.permissions

  const can = useCallback(
    (module: PermissionModule, action: PermissionAction) => permissions?.[module]?.includes(action) ?? false,
    [permissions],
  )

  return { can }
}
