import type { EnvironmentId } from './environment'
import type { PermissionMatrix } from './permissions'

/**
 * Every role in the system. Each role gets its own navigation and portal.
 * (Only super_admin and company_admin can sign in from Set 01 screens.)
 *
 * 'super_admin' means "StockPulse platform staff": everyone who signs in to the
 * Super Admin portal. What each of them may do there is decided by their
 * platform role (Super Admin, Billing Operations, ...) via `permissions`.
 */
export type UserRole =
  | 'super_admin'
  | 'company_admin'
  | 'warehouse_manager'
  | 'purchase_officer'
  | 'sales_officer'
  | 'warehouse_staff'
  | 'accountant'
  | 'supplier'
  | 'customer'

/** The signed-in user, as returned by the auth service. */
export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: UserRole
  /** Company the user belongs to. Empty for platform users (Super Admin). */
  companyId?: string
  companyName?: string
  /** Platform staff only: name of their platform role, e.g. "Billing Operations". */
  platformRoleName?: string
  /** Company staff only: name of their company role, e.g. "Company Admin". */
  companyRoleName?: string
  /**
   * What the user may do: platform modules for platform staff,
   * company modules for company staff (from their role).
   */
  permissions?: PermissionMatrix
}

/** What we keep after a successful login. */
export interface AuthSession {
  user: AuthUser
  token: string
  environment: EnvironmentId
  /** ISO date-time when the session stops being valid. */
  expiresAt: string
}

export interface SuperAdminLoginRequest {
  email: string
  password: string
  rememberMe: boolean
}

export interface CompanyLoginRequest {
  companyIdentifier: string
  email: string
  password: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

/** Public details shown on the company login screen after typing an identifier. */
export interface CompanyWorkspaceSummary {
  id: string
  slug: string
  name: string
  initials: string
  activeWarehouses: number
  status: 'operational' | 'suspended' | 'pending'
}
