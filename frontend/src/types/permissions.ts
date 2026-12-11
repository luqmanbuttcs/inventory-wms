/**
 * Platform permissions (Super Admin portal).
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

/** 'companies' | 'subscriptions' | ... (built from the list above). */
export type PlatformModule = (typeof PLATFORM_MODULES)[number]['key']
/** 'view' | 'create' | ... */
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]['key']

/** For each module, the actions allowed. A missing module means "no access". */
export type PermissionMatrix = Partial<Record<PlatformModule, PermissionAction[]>>

/** Every action on every module: used for the built-in Super Admin role. */
export function fullAccessMatrix(): PermissionMatrix {
  const matrix: PermissionMatrix = {}
  for (const module of PLATFORM_MODULES) {
    matrix[module.key] = PERMISSION_ACTIONS.map((action) => action.key)
  }
  return matrix
}
