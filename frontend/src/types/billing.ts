/**
 * SaaS plans, subscriptions, invoices and payment transactions.
 * All amounts are in Pakistani Rupees (PKR) and stored as whole rupees.
 */

export type BillingCycle = 'monthly' | 'annual'

export type PlanFeatureKey =
  | 'barcode_scanning'
  | 'multi_warehouse_transfers'
  | 'batch_expiry_tracking'
  | 'fbr_einvoicing'
  | 'partner_portals'
  | 'api_access'
  | 'advanced_reports'
  | 'priority_support'
  | 'account_manager'

export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  monthlyPrice: number
  annualPrice: number
  /** null = unlimited. */
  maxWarehouses: number | null
  maxBranches: number | null
  maxStaffUsers: number | null
  maxProducts: number | null
  storageGb: number
  trialDays: number
  features: PlanFeatureKey[]
  /** Inactive plans stay on existing subscriptions but can't be chosen for new ones. */
  isActive: boolean
}

export type PlanInput = Omit<SubscriptionPlan, 'id' | 'isActive'>

export type SubscriptionStatus = 'active' | 'trial' | 'past_due' | 'expired' | 'cancelled'

export interface Subscription {
  id: string
  companyId: string
  planId: string
  billingCycle: BillingCycle
  /** Price per billing cycle, before sales tax. */
  amount: number
  startDate: string
  renewalDate: string
  status: SubscriptionStatus
  autoRenew: boolean
}

/** Subscription joined with display names, as returned to list screens. */
export interface SubscriptionRow extends Subscription {
  companyName: string
  companyCode: string
  planName: string
}

export interface SubscriptionListQuery {
  search?: string
  status?: SubscriptionStatus | ''
  billingCycle?: BillingCycle | ''
  page: number
  pageSize: number
}

export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'refunded' | 'void'

/**
 * An invoice. Paid, refunded and void invoices are final: they can be viewed
 * and printed but never edited (the backend must refuse changes too).
 */
export interface Invoice {
  id: string
  number: string
  companyId: string
  /** Company name and NTN at the time of issue (kept even if the company is renamed later). */
  companyName: string
  companyTaxNumber: string
  companyAddress: string
  subscriptionId: string
  planName: string
  billingCycle: BillingCycle
  periodStart: string
  periodEnd: string
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  issueDate: string
  dueDate: string
  paidAt: string | null
  status: InvoiceStatus
  /** Why the invoice was voided or refunded, if it was. */
  note: string
}

export interface InvoiceListQuery {
  search?: string
  status?: InvoiceStatus | ''
  companyId?: string
  page: number
  pageSize: number
}

export interface InvoiceSummary {
  collectedThisMonth: number
  pending: number
  overdue: number
  refunded: number
}

export type PaymentMethod = 'card' | 'bank_transfer' | 'jazzcash' | 'easypaisa' | 'raast'
export type TransactionStatus = 'successful' | 'failed' | 'pending' | 'refunded'

export interface Transaction {
  id: string
  invoiceId: string
  invoiceNumber: string
  companyId: string
  companyName: string
  method: PaymentMethod
  /** Masked details, e.g. "Visa •••• 4242" or "JazzCash 0300 ••• 4567". */
  methodDetail: string
  amount: number
  currency: 'PKR'
  status: TransactionStatus
  createdAt: string
  /** Reference from the payment gateway. */
  gatewayReference: string
  failureReason: string
  refundReason: string
}

export interface TransactionListQuery {
  search?: string
  status?: TransactionStatus | ''
  method?: PaymentMethod | ''
  companyId?: string
  /** ISO dates (yyyy-mm-dd), inclusive. */
  dateFrom?: string
  dateTo?: string
  page: number
  pageSize: number
}
