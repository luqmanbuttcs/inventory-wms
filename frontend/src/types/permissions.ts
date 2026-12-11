/**
 * Permissions for both portals:
 * - Platform modules: what StockPulse staff may do in the Super Admin portal.
 * - Company modules: what a company's staff may do inside their own company.
 *
 * A permission is a pair: a module (what) + an action (what you may do).
 * Example: { companies: ['view', 'update'] } means "can open and edit companies".
 *
 * The UI uses these only to hide buttons the user can't use.
 * The backend must check the same permissions on every request.
 */
export const PLATFORM_MODULES = [
  { key: 'companies', label: 'Companies' },
  { key: 'subscriptions', label: 'Subscriptions' },
  { key: 'plans', label: 'Subscription Plans' },
  { key: 'billing', label: 'Billing & Invoices' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'platform_users', label: 'Platform Users' },
  { key: 'roles', label: 'Roles & Permissions' },
] as const

export const PERMISSION_ACTIONS = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'update', label: 'Update' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Approve' },
  { key: 'export', label: 'Export' },
  { key: 'manage', label: 'Manage' },
] as const

/** Modules inside a company workspace (Company Admin portal and staff portals). */
export const COMPANY_MODULES = [
  { key: 'products', label: 'Products & Catalog' },
  { key: 'inventory', label: 'Inventory & Adjustments' },
  { key: 'warehouses', label: 'Warehouses & Locations' },
  { key: 'purchasing', label: 'Purchasing & Receiving' },
  { key: 'sales', label: 'Sales & Dispatch' },
  { key: 'finance', label: 'Costing & Finance' },
  { key: 'reports', label: 'Reports' },
  { key: 'staff', label: 'Staff & Roles' },
  { key: 'settings', label: 'Company Settings' },
] as const

/** 'companies' | 'subscriptions' | ... (built from the list above). */
export type PlatformModule = (typeof PLATFORM_MODULES)[number]['key']
/** 'products' | 'inventory' | ... */
export type CompanyModule = (typeof COMPANY_MODULES)[number]['key']
/** Any module, platform or company. */
export type PermissionModule = PlatformModule | CompanyModule
/** 'view' | 'create' | ... */
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]['key']

/** Company roles don't use "Manage": activating/deactivating counts as "Update". */
export const COMPANY_PERMISSION_ACTIONS = PERMISSION_ACTIONS.filter((action) => action.key !== 'manage')

/** For each module, the actions allowed. A missing module means "no access". */
export type PermissionMatrix = Partial<Record<PermissionModule, PermissionAction[]>>

/** Every action on every module: used for the built-in Super Admin role. */
export function fullAccessMatrix(): PermissionMatrix {
  const matrix: PermissionMatrix = {}
  for (const module of PLATFORM_MODULES) {
    matrix[module.key] = PERMISSION_ACTIONS.map((action) => action.key)
  }
  return matrix
}

/** Every action on every company module: used for the built-in Company Admin role. */
export function fullCompanyAccessMatrix(): PermissionMatrix {
  const matrix: PermissionMatrix = {}
  for (const module of COMPANY_MODULES) {
    matrix[module.key] = COMPANY_PERMISSION_ACTIONS.map((action) => action.key)
  }
  return matrix
}
