import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, logActivity, saveStore } from '@/mocks/platformStore'
import type { PagedResult } from '@/types/api'
import type { Invoice, InvoiceListQuery, InvoiceStatus, InvoiceSummary } from '@/types/billing'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Platform invoices (Set 02, screen 7).
 *
 * Paid, refunded and void invoices are final records: this service offers no way
 * to edit them, and the backend must reject any attempt.
 */

/** Invoices that are finished and can no longer change. */
export const FINAL_INVOICE_STATUSES: InvoiceStatus[] = ['paid', 'refunded', 'void']

export function isInvoiceFinal(invoice: Pick<Invoice, 'status'>): boolean {
  return FINAL_INVOICE_STATUSES.includes(invoice.status)
}

export const invoiceService = {
  /** GET /platform/invoices?search=&status=&companyId=&page=&pageSize= */
  async list(query: InvoiceListQuery): Promise<PagedResult<Invoice>> {
    if (!USE_MOCK_API) return http.get(`/platform/invoices${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('billing', 'view')
    const rows = getPlatformStore()
      .invoices.filter((invoice) => matchesSearch(query.search, invoice.number, invoice.companyName))
      .filter((invoice) => !query.status || invoice.status === query.status)
      .filter((invoice) => !query.companyId || invoice.companyId === query.companyId)
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
    return paginate(rows, query.page, query.pageSize)
  },

  /** Totals for the cards above the table. GET /platform/invoices/summary */
  async summary(): Promise<InvoiceSummary> {
    if (!USE_MOCK_API) return http.get('/platform/invoices/summary')

    await simulateNetworkDelay(250)
    const thisMonth = new Date().toISOString().slice(0, 7)
    const summary: InvoiceSummary = { collectedThisMonth: 0, pending: 0, overdue: 0, refunded: 0 }
    for (const invoice of getPlatformStore().invoices) {
      if (invoice.status === 'paid' && invoice.paidAt?.startsWith(thisMonth)) summary.collectedThisMonth += invoice.total
      if (invoice.status === 'pending') summary.pending += invoice.total
      if (invoice.status === 'overdue') summary.overdue += invoice.total
      if (invoice.status === 'refunded') summary.refunded += invoice.total
    }
    return summary
  },

  /** GET /platform/invoices/:id */
  async get(invoiceId: string): Promise<Invoice> {
    if (!USE_MOCK_API) return http.get(`/platform/invoices/${invoiceId}`)

    await simulateNetworkDelay(250)
    requirePermission('billing', 'view')
    const invoice = getPlatformStore().invoices.find((item) => item.id === invoiceId)
    if (!invoice) throw new ApiError('Invoice not found.', 404, 'NOT_FOUND')
    return invoice
  },

  /**
   * Cancel an unpaid invoice (e.g. issued by mistake). Final invoices can't be voided.
   * POST /platform/invoices/:id/void  { reason }
   */
  async voidInvoice(invoiceId: string, reason: string): Promise<Invoice> {
    if (!USE_MOCK_API) return http.post(`/platform/invoices/${invoiceId}/void`, { reason })

    await simulateNetworkDelay()
    requirePermission('billing', 'manage')
    const store = getPlatformStore()
    const invoice = store.invoices.find((item) => item.id === invoiceId)
    if (!invoice) throw new ApiError('Invoice not found.', 404, 'NOT_FOUND')
    if (isInvoiceFinal(invoice)) {
      throw new ApiError('This invoice is final and can no longer be changed.', 409, 'INVOICE_LOCKED')
    }
    invoice.status = 'void'
    invoice.note = reason
    logActivity(store, {
      companyId: invoice.companyId,
      message: `Invoice ${invoice.number} was voided`,
      actor: currentActorName(),
      kind: 'billing',
    })
    saveStore()
    return invoice
  },
}
