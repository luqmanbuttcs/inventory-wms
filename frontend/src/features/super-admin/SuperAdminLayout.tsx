import { AppShell } from '@/components/layout/app-shell/AppShell'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS } from '@/routes/paths'
import { GlobalSearch } from './components/GlobalSearch'
import { NotificationsMenu } from './components/NotificationsMenu'
import { buildSuperAdminNav } from './superAdminNav'

/** Frame for every Super Admin page (Set 02). */
export function SuperAdminLayout() {
  const { can } = usePermissions()
  return (
    <AppShell
      portalLabel="Super Admin"
      homePath={PATHS.superAdminDashboard}
      signOutPath={PATHS.superAdminLogin}
      navSections={buildSuperAdminNav(can)}
      search={<GlobalSearch />}
      notifications={<NotificationsMenu />}
    />
  )
}
