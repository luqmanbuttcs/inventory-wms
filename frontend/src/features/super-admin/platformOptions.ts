import type { SelectOption } from '@/types/common'
import type {
  BillingCycle,
  InvoiceStatus,
  PaymentMethod,
  PlanFeatureKey,
  SubscriptionStatus,
  TransactionStatus,
} from '@/types/billing'
import type { CompanyStatus } from '@/types/company'
import type { PlatformUserStatus } from '@/types/platform'

/**
 * Labels for every status and fixed choice in the Super Admin portal.
 * Filters, badges and forms all read from here, so a label is changed in one place.
 *
 * `tone` picks the badge colour; the text label always goes with it,
 * so meaning never depends on colour alone.
 */
type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'error'

export const COMPANY_STATUS: Record<CompanyStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'Pending Verification', tone: 'warning' },
  suspended: { label: 'Suspended', tone: 'error' },
}

export const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  trial: { label: 'Trial', tone: 'primary' },
  past_due: { label: 'Past Due', tone: 'warning' },
  expired: { label: 'Expired', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'error' },
}

export const INVOICE_STATUS: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  paid: { label: 'Paid', tone: 'success' },
  pending: { label: 'Pending', tone: 'primary' },
  overdue: { label: 'Overdue', tone: 'error' },
  refunded: { label: 'Refunded', tone: 'warning' },
  void: { label: 'Void', tone: 'neutral' },
}

export const TRANSACTION_STATUS: Record<TransactionStatus, { label: string; tone: Tone }> = {
  successful: { label: 'Successful', tone: 'success' },
  failed: { label: 'Failed', tone: 'error' },
  pending: { label: 'Pending', tone: 'primary' },
  refunded: { label: 'Refunded', tone: 'warning' },
}

export const USER_STATUS: Record<PlatformUserStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  invited: { label: 'Invited', tone: 'primary' },
  deactivated: { label: 'Deactivated', tone: 'neutral' },
}

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = { monthly: 'Monthly', annual: 'Annual' }

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Debit / Credit Card',
  bank_transfer: 'Bank Transfer (IBFT)',
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  raast: 'Raast',
}

export const PLAN_FEATURES: Array<{ key: PlanFeatureKey; label: string }> = [
  { key: 'barcode_scanning', label: 'Barcode & QR scanning' },
  { key: 'multi_warehouse_transfers', label: 'Multi-warehouse transfers' },
  { key: 'batch_expiry_tracking', label: 'Batch & expiry tracking' },
  { key: 'fbr_einvoicing', label: 'FBR e-invoicing' },
  { key: 'partner_portals', label: 'Supplier & customer portals' },
  { key: 'api_access', label: 'API access' },
  { key: 'advanced_reports', label: 'Advanced reports' },
  { key: 'priority_support', label: 'Priority support' },
  { key: 'account_manager', label: 'Dedicated account manager' },
]

/** Pakistani provinces and territories, for company addresses. */
export const PROVINCE_OPTIONS: SelectOption[] = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu and Kashmir',
].map((name) => ({ value: name, label: name }))

/** Turn a status map into drop-down options: [{ value: 'active', label: 'Active' }, ...]. */
export function toOptions(map: Record<string, { label: string } | string>): SelectOption[] {
  return Object.entries(map).map(([value, entry]) => ({ value, label: typeof entry === 'string' ? entry : entry.label }))
}
