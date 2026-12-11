import { Building2, Grid3x3, Users, Warehouse } from 'lucide-react'
import { AppShell } from '@/components/layout/app-shell/AppShell'
import { GlobalSearch } from '@/components/layout/app-shell/GlobalSearch'
import { NotificationsMenu } from '@/components/layout/app-shell/NotificationsMenu'
import { WorkspaceProvider } from '@/context/WorkspaceProvider'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS } from '@/routes/paths'
import { companyNotificationService } from '@/services/company/companyNotificationService'
import { companySearchService } from '@/services/company/companySearchService'
import { CompanyBadge } from './components/CompanyBadge'
import { FacilitySelector } from './components/FacilitySelector'
import { buildCompanyNav } from './companyNav'

const SEARCH_ICONS = { facility: Warehouse, location: Grid3x3, staff: Users }

/** Frame for every Company Admin page (Set 03): company context, sidebar and top bar. */
export function CompanyLayout() {
  const { can } = usePermissions()
  return (
    <WorkspaceProvider>
      <AppShell
        portalLabel="Company Portal"
        homePath={PATHS.companyDashboard}
        signOutPath={PATHS.companyLogin}
        navSections={buildCompanyNav(can)}
        topBarStart={
          <>
            <CompanyBadge />
            <FacilitySelector />
          </>
        }
        search={
          <GlobalSearch
            search={companySearchService.search}
            icons={SEARCH_ICONS}
            label="Search warehouses, bin locations and staff"
            placeholder="Search warehouses, bins, staff…"
          />
        }
        notifications={<NotificationsMenu source={companyNotificationService} viewAllPath={PATHS.companyNotifications} />}
        profileLinks={can('settings', 'view') ? [{ label: 'Company profile', to: PATHS.companyProfile, icon: Building2 }] : []}
      />
    </WorkspaceProvider>
  )
}
