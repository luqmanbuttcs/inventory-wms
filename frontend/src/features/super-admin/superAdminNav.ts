import {
  Building2,
  CreditCard,
  FileText,
  Layers,
  LayoutDashboard,
  Repeat,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { NavSection } from '@/components/layout/app-shell/navTypes'
import { PATHS } from '@/routes/paths'
import type { PermissionAction, PlatformModule } from '@/types/permissions'

/**
 * Super Admin sidebar. Each link names the permission needed to see it;
 * links the user can't open are left out (see buildSuperAdminNav).
 */
const NAV: Array<{ title?: string; items: Array<{ label: string; to: string; icon: NavSection['items'][number]['icon']; module?: PlatformModule }> }> = [
  { items: [{ label: 'Dashboard', to: PATHS.superAdminDashboard, icon: LayoutDashboard }] },
  {
    title: 'Tenants',
    items: [
      { label: 'Companies', to: PATHS.superAdminCompanies, icon: Building2, module: 'companies' },
      { label: 'Subscriptions', to: PATHS.superAdminSubscriptions, icon: Repeat, module: 'subscriptions' },
      { label: 'Plans', to: PATHS.superAdminPlans, icon: Layers, module: 'plans' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { label: 'Billing & Invoices', to: PATHS.superAdminBilling, icon: FileText, module: 'billing' },
      { label: 'Transactions', to: PATHS.superAdminTransactions, icon: CreditCard, module: 'transactions' },
    ],
  },
  {
    title: 'Access',
    items: [
      { label: 'Platform Users', to: PATHS.superAdminUsers, icon: Users, module: 'platform_users' },
      { label: 'Roles & Permissions', to: PATHS.superAdminRoles, icon: ShieldCheck, module: 'roles' },
    ],
  },
]

export function buildSuperAdminNav(can: (module: PlatformModule, action: PermissionAction) => boolean): NavSection[] {
  return NAV.map((section) => ({
    title: section.title,
    items: section.items.filter((item) => !item.module || can(item.module, 'view')),
  })).filter((section) => section.items.length > 0)
}

/** First breadcrumb on every Super Admin page. */
export const SUPER_ADMIN_CRUMB = { label: 'Super Admin', to: PATHS.superAdminDashboard }
