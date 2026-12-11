import type { EnvironmentId } from './environment'
import type { BillingCycle, Subscription, SubscriptionPlan } from './billing'
import type { BusinessType } from './registration'

/**
 * A tenant company as the Super Admin sees it (platform-level record).
 * The company's own day-to-day data (products, stock, orders) is separate
 * and is never loaded into the Super Admin screens.
 */
export type CompanyStatus = 'active' | 'pending' | 'suspended'

export interface CompanyWarehouse {
  code: string
  name: string
  city: string
  type: 'primary' | 'regional'
  isActive: boolean
}

export interface CompanyOwner {
  fullName: string
  title: string
  email: string
  phone: string
}

export interface Company {
  id: string
  /** Short human-friendly id shown in tables, e.g. "CMP-1042". */
  code: string
  /** Workspace name used at login: "<slug>.stockpulse.pk". */
  slug: string
  name: string
  businessType: BusinessType
  status: CompanyStatus
  environment: EnvironmentId

  email: string
  phone: string
  website: string
  address: string
  city: string
  province: string
  country: string
  /** Pakistan: NTN (National Tax Number). */
  taxNumber: string

  owner: CompanyOwner
  planId: string
  branchCount: number
  staffCount: number
  productCount: number
  warehouses: CompanyWarehouse[]

  /** ISO date-time. */
  registeredAt: string
  /** Reference from the online registration form ("APP-..."), empty if added by staff. */
  applicationReference: string
}

export interface CompanyListQuery {
  search?: string
  status?: CompanyStatus | ''
  planId?: string
  page: number
  pageSize: number
}

/** Fields sent when creating or editing a company. */
export interface CompanyInput {
  name: string
  slug: string
  businessType: BusinessType
  email: string
  phone: string
  website: string
  address: string
  city: string
  province: string
  country: string
  taxNumber: string
  owner: CompanyOwner
  planId: string
  billingCycle: BillingCycle
  branchCount: number
  staffCount: number
  productCount: number
  warehouses: CompanyWarehouse[]
}

/** A staff account inside one company (shown on the Company Details "Users" tab). */
export interface CompanyUser {
  id: string
  companyId: string
  fullName: string
  email: string
  roleLabel: string
  /** Same statuses as the company's own staff list. */
  status: 'active' | 'invited' | 'deactivated'
  lastLoginAt: string | null
}

/** A company plus display fields, as shown in the companies table. */
export interface CompanyRow extends Company {
  planName: string
}

/** Everything the Company Details screen needs in one call. */
export interface CompanyDetails {
  company: Company
  plan: SubscriptionPlan | null
  subscription: Subscription | null
  activeUserCount: number
}
