import { Building2, CreditCard, FileText } from 'lucide-react'
import { AppShell } from '@/components/layout/app-shell/AppShell'
import { GlobalSearch } from '@/components/layout/app-shell/GlobalSearch'
import { NotificationsMenu } from '@/components/layout/app-shell/NotificationsMenu'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS } from '@/routes/paths'
import { notificationService } from '@/services/platform/notificationService'
import { searchService } from '@/services/platform/searchService'
import { buildSuperAdminNav } from './superAdminNav'

const SEARCH_ICONS = { company: Building2, invoice: FileText, transaction: CreditCard }

/** Frame for every Super Admin page (Set 02). */
export function SuperAdminLayout() {
  const { can } = usePermissions()
  return (
    <AppShell
      portalLabel="Super Admin"
      homePath={PATHS.superAdminDashboard}
      signOutPath={PATHS.superAdminLogin}
      navSections={buildSuperAdminNav(can)}
      search={
        <GlobalSearch
          search={searchService.search}
          icons={SEARCH_ICONS}
          label="Search companies, invoices and transactions"
          placeholder="Search companies, invoices, transactions…"
        />
      }
      notifications={<NotificationsMenu source={notificationService} viewAllPath={PATHS.superAdminNotifications} />}
    />
  )
}
