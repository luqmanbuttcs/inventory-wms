import type { UserRole } from '@/types/auth'

/**
 * Every URL in the app, defined once.
 * Always use these constants (e.g. navigate(PATHS.environment)) instead of
 * typing URLs by hand, so a renamed route only needs one change.
 */
export const PATHS = {
  // Set 01 – public / authentication
  home: '/',
  environment: '/environment',
  superAdminLogin: '/login/super-admin',
  companyLogin: '/login/company',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',

  // Set 01 – company registration
  registerProfile: '/register/company-profile',
  registerOperations: '/register/operations',
  registerReview: '/register/review',
  registerSuccess: '/register/submitted',

  // Set 02 – Super Admin portal
  superAdminDashboard: '/super-admin/dashboard',
  superAdminCompanies: '/super-admin/companies',
  superAdminCompanyNew: '/super-admin/companies/new',
  superAdminCompanyDetails: '/super-admin/companies/:companyId',
  superAdminCompanyEdit: '/super-admin/companies/:companyId/edit',
  superAdminSubscriptions: '/super-admin/subscriptions',
  superAdminPlans: '/super-admin/plans',
  superAdminBilling: '/super-admin/billing',
  superAdminInvoicePrint: '/super-admin/billing/invoices/:invoiceId/print',
  superAdminTransactions: '/super-admin/transactions',
  superAdminUsers: '/super-admin/platform-users',
  superAdminRoles: '/super-admin/roles',
  superAdminNotifications: '/super-admin/notifications',

  // Company workspace (built in Set 03)
  companyDashboard: '/app/dashboard',
} as const

/** Paths that contain an id. Use these instead of building strings by hand. */
export const superAdminPaths = {
  companyDetails: (companyId: string) => `/super-admin/companies/${companyId}`,
  companyEdit: (companyId: string) => `/super-admin/companies/${companyId}/edit`,
  invoicePrint: (invoiceId: string) => `/super-admin/billing/invoices/${invoiceId}/print`,
}

/** Where each role lands after signing in. More portals are added in later sets. */
export function getHomePathForRole(role: UserRole): string {
  return role === 'super_admin' ? PATHS.superAdminDashboard : PATHS.companyDashboard
}
