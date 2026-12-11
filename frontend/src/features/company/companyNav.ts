import {
  BadgeDollarSign,
  BarChart3,
  Boxes,
  Building2,
  FileCog,
  Grid3x3,
  Hash,
  LayoutDashboard,
  Package,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import type { NavSection } from '@/components/layout/app-shell/navTypes'
import { PATHS } from '@/routes/paths'
import type { CompanyModule, PermissionAction } from '@/types/permissions'

/**
 * Company Admin sidebar. Each link names the module needed to see it;
 * links the user's role can't open are left out.
 * Modules built in later sets are listed with a "Soon" tag and open a short placeholder page.
 */
interface CompanyNavItem {
  label: string
  to: string
  icon: LucideIcon
  module?: CompanyModule
  badge?: string
}

const NAV: Array<{ title?: string; items: CompanyNavItem[] }> = [
  { items: [{ label: 'Dashboard', to: PATHS.companyDashboard, icon: LayoutDashboard }] },
  {
    title: 'Operations',
    items: [
      { label: 'Products', to: PATHS.companyProducts, icon: Package, module: 'products', badge: 'Soon' },
      { label: 'Inventory', to: PATHS.companyInventory, icon: Boxes, module: 'inventory', badge: 'Soon' },
      { label: 'Purchasing', to: PATHS.companyPurchasing, icon: ShoppingCart, module: 'purchasing', badge: 'Soon' },
      { label: 'Sales & Delivery', to: PATHS.companySales, icon: Truck, module: 'sales', badge: 'Soon' },
      { label: 'Costing & Finance', to: PATHS.companyFinance, icon: BadgeDollarSign, module: 'finance', badge: 'Soon' },
      { label: 'Reports', to: PATHS.companyReports, icon: BarChart3, module: 'reports', badge: 'Soon' },
    ],
  },
  {
    title: 'Warehouse Setup',
    items: [
      { label: 'Branches & Warehouses', to: PATHS.companyFacilities, icon: Warehouse, module: 'warehouses' },
      { label: 'Zones & Bin Locations', to: PATHS.companyLocations, icon: Grid3x3, module: 'warehouses' },
    ],
  },
  {
    title: 'People',
    items: [
      { label: 'Staff', to: PATHS.companyStaff, icon: Users, module: 'staff' },
      { label: 'Roles & Permissions', to: PATHS.companyRoles, icon: ShieldCheck, module: 'staff' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { label: 'Company Profile', to: PATHS.companyProfile, icon: Building2, module: 'settings' },
      { label: 'Units, Categories & Tax', to: PATHS.companyCatalogSettings, icon: Ruler, module: 'settings' },
      { label: 'Numbering & Rules', to: PATHS.companyRules, icon: Hash, module: 'settings' },
      { label: 'Documents & Alerts', to: PATHS.companyDocumentSettings, icon: FileCog, module: 'settings' },
    ],
  },
]

export function buildCompanyNav(can: (module: CompanyModule, action: PermissionAction) => boolean): NavSection[] {
  return NAV.map((section) => ({
    title: section.title,
    items: section.items.filter((item) => !item.module || can(item.module, 'view')),
  })).filter((section) => section.items.length > 0)
}

/** First breadcrumb on every company page. */
export const COMPANY_CRUMB = { label: 'Dashboard', to: PATHS.companyDashboard }
export const SETTINGS_CRUMB = { label: 'Settings', to: PATHS.companyProfile }
