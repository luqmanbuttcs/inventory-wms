import { Navigate, Outlet, useLocation } from 'react-router'
import { AccessDeniedPage } from '@/features/placeholder/AccessDeniedPage'
import { useAuth } from '@/hooks/useAuth'
import { useEnvironment } from '@/hooks/useEnvironment'
import { usePermissions } from '@/hooks/usePermissions'
import type { UserRole } from '@/types/auth'
import type { PermissionAction, PermissionModule } from '@/types/permissions'
import { getHomePathForRole, PATHS } from './paths'

/**
 * Route guards: small components that decide whether a page may be shown.
 * They wrap groups of routes in router.tsx.
 *
 * Reminder: guards only protect the UI. The backend must check permissions too.
 */

/** Pages that need an environment (login, registration). Otherwise go choose one first. */
export function RequireEnvironment() {
  const { environment } = useEnvironment()
  const location = useLocation()

  if (!environment) {
    // Remember where the user was going, so we can send them back after they choose.
    return <Navigate to={PATHS.environment} replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

/** Pages for signed-in users with one of the allowed roles. */
export function RequireRole({ roles }: { roles: UserRole[] }) {
  const { session } = useAuth()
  const { environment } = useEnvironment()

  // Not signed in, or signed in to a different environment than the one selected now.
  if (!session || session.environment !== environment?.id) {
    const loginPath = roles.includes('super_admin') ? PATHS.superAdminLogin : PATHS.companyLogin
    return <Navigate to={loginPath} replace />
  }

  if (!roles.includes(session.user.role)) {
    return <Navigate to={getHomePathForRole(session.user.role)} replace />
  }

  return <Outlet />
}

/**
 * Pages inside the Super Admin portal that need a specific permission,
 * e.g. the "Add Company" form needs companies:create.
 * Users without it see an "Access denied" message instead.
 */
export function RequirePermission({ module, action = 'view' }: { module: PermissionModule; action?: PermissionAction }) {
  const { can } = usePermissions()
  return can(module, action) ? <Outlet /> : <AccessDeniedPage />
}
