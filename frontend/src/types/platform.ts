import type { CompanyRow } from './company'
import type { PermissionMatrix } from './permissions'

/**
 * Platform staff (people who work for StockPulse itself, not for a tenant company),
 * their roles, the activity feed and notifications of the Super Admin portal.
 */

export type PlatformUserStatus = 'active' | 'invited' | 'deactivated'

export interface PlatformUser {
  id: string
  fullName: string
  email: string
  phone: string
  roleId: string
  status: PlatformUserStatus
  lastLoginAt: string | null
  createdAt: string
}

export interface PlatformUserRow extends PlatformUser {
  roleName: string
}

export interface PlatformUserInput {
  fullName: string
  email: string
  phone: string
  roleId: string
}

export interface PlatformUserListQuery {
  search?: string
  roleId?: string
  status?: PlatformUserStatus | ''
  page: number
  pageSize: number
}

export interface PlatformRole {
  id: string
  name: string
  description: string
  /** Built-in roles (Super Admin) can't be edited, so nobody locks themselves out. */
  isSystem: boolean
  permissions: PermissionMatrix
}

export interface PlatformRoleWithCount extends PlatformRole {
  userCount: number
}

export interface PlatformRoleInput {
  name: string
  description: string
  /** Start the new role with the permissions of an existing role (optional). */
  copyFromRoleId?: string
}

/** One line in an activity feed. companyId is set when the event concerns one tenant. */
export interface ActivityEvent {
  id: string
  companyId: string | null
  message: string
  actor: string
  createdAt: string
  kind: 'company' | 'billing' | 'subscription' | 'user' | 'security'
}

export interface PlatformNotification {
  id: string
  title: string
  message: string
  createdAt: string
  isRead: boolean
  /** App path to open when the notification is clicked. */
  link: string
}

export interface SearchResult {
  kind: 'company' | 'invoice' | 'transaction'
  id: string
  title: string
  subtitle: string
  link: string
}

export interface MonthlyRevenue {
  /** "2026-12" */
  month: string
  /** "Dec 2026" */
  label: string
  /** Net revenue (before sales tax) from invoices paid that month. */
  revenue: number
}

export interface PlatformDashboardSummary {
  totalCompanies: number
  activeCompanies: number
  pendingCompanies: number
  suspendedCompanies: number
  newCompaniesLast30Days: number
  totalWarehouses: number
  totalProducts: number
  activeSubscriptions: number
  trialSubscriptions: number
  /** Net revenue so far this month (month to date). */
  revenueThisMonth: number
  /** Net revenue for the whole of last month. */
  revenueLastMonth: number
  revenueByMonth: MonthlyRevenue[]
  companiesByPlan: Array<{ planId: string; planName: string; count: number }>
  recentActivity: ActivityEvent[]
  latestRegistrations: CompanyRow[]
}
