import { PATHS, superAdminPaths } from '@/routes/paths'
import type {
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  Subscription,
  SubscriptionPlan,
  Transaction,
} from '@/types/billing'
import type { Company } from '@/types/company'
import type { ActivityEvent, PlatformNotification } from '@/types/platform'
import type { SubscriptionSeed } from './companies'

/**
 * Builds realistic billing history from the company list:
 * one subscription per company, its invoices since sign-up,
 * and the payment transactions for those invoices.
 *
 * Everything is calculated (no random numbers), so the data is the same on
 * every reload and the dashboard totals always match the tables.
 */

/** The "today" the mock history is built around. */
export const MOCK_TODAY = new Date('2026-12-11T09:00:00+05:00')

export const SALES_TAX_RATE = 0.16
const PAYMENT_TERMS_DAYS = 14

// ---------- small date and number helpers ----------

function addDays(date: Date, days: number): Date {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

function addMonths(date: Date, months: number): Date {
  const copy = new Date(date)
  copy.setMonth(copy.getMonth() + months)
  return copy
}

/** A stable number from a string, used instead of Math.random() so data never changes. */
function hashOf(text: string): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

// ---------- payment methods ----------

const PAYMENT_PROFILES: Array<{ method: PaymentMethod; detail: string }> = [
  { method: 'card', detail: 'Visa •••• 4242' },
  { method: 'bank_transfer', detail: 'Meezan Bank IBFT' },
  { method: 'jazzcash', detail: 'JazzCash 0300 ••• 4567' },
  { method: 'card', detail: 'Mastercard •••• 1004' },
  { method: 'easypaisa', detail: 'Easypaisa 0345 ••• 1122' },
  { method: 'raast', detail: 'Raast ID 0321 ••• 7788' },
  { method: 'bank_transfer', detail: 'HBL Bank Transfer' },
]

const FAILURE_REASONS = ['Card declined by issuing bank', 'Insufficient balance in wallet', 'OTP not confirmed in time']

// ---------- main builder ----------

export interface BillingData {
  subscriptions: Subscription[]
  invoices: Invoice[]
  transactions: Transaction[]
}

export function buildBillingData(companies: Company[], seeds: SubscriptionSeed[], plans: SubscriptionPlan[]): BillingData {
  const subscriptions: Subscription[] = []
  const invoices: Invoice[] = []
  const transactions: Transaction[] = []

  for (const company of companies) {
    const seed = seeds.find((item) => item.companyId === company.id)
    const plan = plans.find((item) => item.id === seed?.planId)
    if (!seed || !plan) continue

    const start = new Date(company.registeredAt)
    const monthsPerPeriod = seed.billingCycle === 'monthly' ? 1 : 12
    const amount = seed.billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice
    const subscriptionId = `sub-${company.id}`

    // Trials: no invoices yet, renewal when the trial ends.
    if (seed.status === 'trial') {
      subscriptions.push({
        id: subscriptionId,
        companyId: company.id,
        planId: plan.id,
        billingCycle: seed.billingCycle,
        amount,
        startDate: start.toISOString(),
        renewalDate: addDays(start, plan.trialDays).toISOString(),
        status: 'trial',
        autoRenew: true,
      })
      continue
    }

    // Every billing period that has started up to today.
    const periodStarts: Date[] = []
    for (let period = start; period <= MOCK_TODAY; period = addMonths(period, monthsPerPeriod)) {
      periodStarts.push(period)
    }
    // Cancelled or expired subscriptions were not renewed for the latest period.
    if ((seed.status === 'cancelled' || seed.status === 'expired') && periodStarts.length > 1) {
      periodStarts.pop()
    }

    const lastPeriod = periodStarts[periodStarts.length - 1]
    subscriptions.push({
      id: subscriptionId,
      companyId: company.id,
      planId: plan.id,
      billingCycle: seed.billingCycle,
      amount,
      startDate: start.toISOString(),
      renewalDate: addMonths(lastPeriod, monthsPerPeriod).toISOString(),
      status: seed.status,
      autoRenew: seed.status === 'active' || seed.status === 'past_due',
    })

    if (amount === 0) continue // Free plan: nothing to invoice.

    const payment = PAYMENT_PROFILES[hashOf(company.id) % PAYMENT_PROFILES.length]

    periodStarts.forEach((periodStart, index) => {
      const isLast = index === periodStarts.length - 1
      const isSecondLast = index === periodStarts.length - 2
      const dueDate = addDays(periodStart, PAYMENT_TERMS_DAYS)
      const hash = hashOf(`${company.id}-${index}`)
      const paidAt = addDays(periodStart, 1 + (hash % 5))

      // Decide the invoice status from the subscription's story.
      let status: InvoiceStatus = 'paid'
      if (seed.status === 'past_due' && isSecondLast) status = 'overdue'
      else if (seed.status === 'past_due' && isLast) status = 'pending'
      else if (seed.status === 'cancelled' && isLast) status = 'refunded'
      else if (paidAt > MOCK_TODAY) status = 'pending'

      const subtotal = amount
      const taxAmount = Math.round(subtotal * SALES_TAX_RATE)
      const invoiceId = `inv-${company.id}-${index + 1}`

      const invoice: Invoice = {
        id: invoiceId,
        number: '', // numbered below, once all invoices are sorted by date
        companyId: company.id,
        companyName: company.name,
        companyTaxNumber: company.taxNumber,
        companyAddress: `${company.address}, ${company.city}, ${company.country}`,
        subscriptionId,
        planName: plan.name,
        billingCycle: seed.billingCycle,
        periodStart: periodStart.toISOString(),
        periodEnd: addDays(addMonths(periodStart, monthsPerPeriod), -1).toISOString(),
        subtotal,
        taxRate: SALES_TAX_RATE,
        taxAmount,
        total: subtotal + taxAmount,
        issueDate: periodStart.toISOString(),
        dueDate: dueDate.toISOString(),
        paidAt: status === 'paid' || status === 'refunded' ? paidAt.toISOString() : null,
        status,
        note: status === 'refunded' ? 'Refunded after the company cancelled within the billing period.' : '',
      }
      invoices.push(invoice)

      // ---- transactions for this invoice ----
      const base = {
        invoiceId,
        companyId: company.id,
        companyName: company.name,
        method: payment.method,
        methodDetail: payment.detail,
        amount: invoice.total,
        currency: 'PKR' as const,
        failureReason: '',
        refundReason: '',
      }
      const failedFirst = status === 'paid' && hash % 4 === 0 && payment.method !== 'bank_transfer'

      if (failedFirst || status === 'overdue') {
        transactions.push({
          ...base,
          id: '',
          invoiceNumber: '',
          status: 'failed',
          createdAt: addDays(periodStart, status === 'overdue' ? 3 : 0).toISOString(),
          gatewayReference: `pg_${hash.toString(36)}f`,
          failureReason: FAILURE_REASONS[hash % FAILURE_REASONS.length],
        })
      }
      if (status === 'paid' || status === 'refunded') {
        transactions.push({
          ...base,
          id: '',
          invoiceNumber: '',
          status: status === 'refunded' ? 'refunded' : 'successful',
          createdAt: paidAt.toISOString(),
          gatewayReference: `pg_${hash.toString(36)}`,
          refundReason: status === 'refunded' ? 'Subscription cancelled; pro-rata refund approved.' : '',
        })
      }
      if (status === 'pending' && payment.method === 'bank_transfer') {
        transactions.push({
          ...base,
          id: '',
          invoiceNumber: '',
          status: 'pending',
          createdAt: addDays(periodStart, 2).toISOString(),
          gatewayReference: `pg_${hash.toString(36)}p`,
        })
      }
    })
  }

  // Give invoices and transactions human-friendly numbers in date order.
  invoices.sort((a, b) => a.issueDate.localeCompare(b.issueDate))
  invoices.forEach((invoice, index) => {
    invoice.number = `INV-${invoice.issueDate.slice(0, 4)}-${String(1001 + index)}`
  })
  transactions.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  transactions.forEach((transaction, index) => {
    transaction.id = `TXN-${100001 + index}`
    transaction.invoiceNumber = invoices.find((invoice) => invoice.id === transaction.invoiceId)?.number ?? ''
  })

  return { subscriptions, invoices, transactions }
}

// ---------- activity feed and notifications ----------

const METHOD_NAMES: Record<PaymentMethod, string> = {
  card: 'card',
  bank_transfer: 'bank transfer',
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  raast: 'Raast',
}

export function buildActivity(companies: Company[], billing: BillingData): ActivityEvent[] {
  const events: ActivityEvent[] = []

  for (const company of companies) {
    events.push({
      id: `act-reg-${company.id}`,
      companyId: company.id,
      message: company.applicationReference
        ? `${company.name} submitted a registration (${company.applicationReference})`
        : `${company.name} was onboarded and its workspace provisioned`,
      actor: company.applicationReference ? 'Self-service registration' : 'Fatima Malik',
      createdAt: company.registeredAt,
      kind: 'company',
    })
    if (company.status === 'suspended') {
      events.push({
        id: `act-sus-${company.id}`,
        companyId: company.id,
        message: `${company.name} was suspended for non-payment`,
        actor: 'Ayesha Siddiqui',
        createdAt: '2026-11-25T11:00:00+05:00',
        kind: 'company',
      })
    }
  }

  for (const subscription of billing.subscriptions) {
    const company = companies.find((item) => item.id === subscription.companyId)
    if (!company) continue
    if (subscription.status === 'cancelled') {
      events.push({
        id: `act-can-${subscription.id}`,
        companyId: company.id,
        message: `${company.name} cancelled its subscription`,
        actor: company.owner.fullName,
        createdAt: addDays(new Date(subscription.renewalDate), -3).toISOString(),
        kind: 'subscription',
      })
    }
  }

  for (const transaction of billing.transactions) {
    const messages: Record<Transaction['status'], string> = {
      successful: `Invoice ${transaction.invoiceNumber} paid via ${METHOD_NAMES[transaction.method]}`,
      failed: `Payment failed for ${transaction.invoiceNumber}: ${transaction.failureReason}`,
      pending: `Bank transfer for ${transaction.invoiceNumber} awaiting confirmation`,
      refunded: `Invoice ${transaction.invoiceNumber} refunded to ${transaction.companyName}`,
    }
    events.push({
      id: `act-${transaction.id}`,
      companyId: transaction.companyId,
      message: messages[transaction.status],
      actor: transaction.status === 'refunded' ? 'Usman Tariq' : 'Payment gateway',
      createdAt: transaction.createdAt,
      kind: 'billing',
    })
  }

  return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function buildNotifications(companies: Company[], billing: BillingData): PlatformNotification[] {
  const notifications: PlatformNotification[] = []

  for (const company of companies.filter((item) => item.status === 'pending')) {
    notifications.push({
      id: `ntf-reg-${company.id}`,
      title: 'Registration awaiting verification',
      message: `${company.name} (${company.city}) needs NTN and document review.`,
      createdAt: company.registeredAt,
      isRead: false,
      link: superAdminPaths.companyDetails(company.id),
    })
  }
  for (const invoice of billing.invoices.filter((item) => item.status === 'overdue')) {
    notifications.push({
      id: `ntf-ovd-${invoice.id}`,
      title: 'Invoice overdue',
      message: `${invoice.number} for ${invoice.companyName} is past its due date.`,
      createdAt: invoice.dueDate,
      isRead: false,
      link: PATHS.superAdminBilling,
    })
  }
  for (const subscription of billing.subscriptions.filter((item) => item.status === 'expired')) {
    const company = companies.find((item) => item.id === subscription.companyId)
    notifications.push({
      id: `ntf-exp-${subscription.id}`,
      title: 'Subscription expired',
      message: `${company?.name ?? 'A company'} did not renew its plan.`,
      createdAt: subscription.renewalDate,
      isRead: true,
      link: PATHS.superAdminSubscriptions,
    })
  }

  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
