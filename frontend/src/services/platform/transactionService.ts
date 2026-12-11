import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, logActivity, saveStore } from '@/mocks/platformStore'
import type { PagedResult } from '@/types/api'
import type { Transaction, TransactionListQuery } from '@/types/billing'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Payment transactions from the payment gateway (Set 02, screen 8).
 * Transactions are a ledger: they are never edited. A refund changes the status
 * and records the reason; in a real system it would also create a gateway refund.
 */

function filterTransactions(query: Omit<TransactionListQuery, 'page' | 'pageSize'>): Transaction[] {
  return getPlatformStore()
    .transactions.filter((txn) => matchesSearch(query.search, txn.id, txn.companyName, txn.invoiceNumber))
    .filter((txn) => !query.status || txn.status === query.status)
    .filter((txn) => !query.method || txn.method === query.method)
    .filter((txn) => !query.companyId || txn.companyId === query.companyId)
    // Dates are compared as yyyy-mm-dd text, which sorts correctly.
    .filter((txn) => !query.dateFrom || txn.createdAt.slice(0, 10) >= query.dateFrom)
    .filter((txn) => !query.dateTo || txn.createdAt.slice(0, 10) <= query.dateTo)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export const transactionService = {
  /** GET /platform/transactions?search=&status=&method=&companyId=&dateFrom=&dateTo=&page=&pageSize= */
  async list(query: TransactionListQuery): Promise<PagedResult<Transaction>> {
    if (!USE_MOCK_API) return http.get(`/platform/transactions${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('transactions', 'view')
    return paginate(filterTransactions(query), query.page, query.pageSize)
  },

  /** GET /platform/transactions/:id */
  async get(transactionId: string): Promise<Transaction> {
    if (!USE_MOCK_API) return http.get(`/platform/transactions/${transactionId}`)

    await simulateNetworkDelay(200)
    requirePermission('transactions', 'view')
    const transaction = getPlatformStore().transactions.find((item) => item.id === transactionId)
    if (!transaction) throw new ApiError('Transaction not found.', 404, 'NOT_FOUND')
    return transaction
  },

  /** GET /platform/transactions/export?... (same filters, no paging) */
  async exportAll(query: Omit<TransactionListQuery, 'page' | 'pageSize'>): Promise<Transaction[]> {
    if (!USE_MOCK_API) return http.get(`/platform/transactions/export${toQueryString(query)}`)

    await simulateNetworkDelay(300)
    requirePermission('transactions', 'export')
    return filterTransactions(query)
  },

  /** Companies that appear in the ledger, for the company filter. */
  async companyOptions(): Promise<Array<{ id: string; name: string }>> {
    if (!USE_MOCK_API) return http.get('/platform/transactions/companies')

    const names = new Map<string, string>()
    for (const txn of getPlatformStore().transactions) names.set(txn.companyId, txn.companyName)
    return [...names].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
  },

  /**
   * Refund a successful payment. POST /platform/transactions/:id/refund  { reason }
   */
  async refund(transactionId: string, reason: string): Promise<Transaction> {
    if (!USE_MOCK_API) return http.post(`/platform/transactions/${transactionId}/refund`, { reason })

    await simulateNetworkDelay(900)
    requirePermission('transactions', 'manage')
    const store = getPlatformStore()
    const transaction = store.transactions.find((item) => item.id === transactionId)
    if (!transaction) throw new ApiError('Transaction not found.', 404, 'NOT_FOUND')
    if (transaction.status !== 'successful') {
      throw new ApiError('Only successful payments can be refunded.', 409, 'NOT_REFUNDABLE')
    }

    transaction.status = 'refunded'
    transaction.refundReason = reason
    const invoice = store.invoices.find((item) => item.id === transaction.invoiceId)
    if (invoice) {
      invoice.status = 'refunded'
      invoice.note = reason
    }
    logActivity(store, {
      companyId: transaction.companyId,
      message: `Payment ${transaction.id} (${transaction.invoiceNumber}) was refunded`,
      actor: currentActorName(),
      kind: 'billing',
    })
    saveStore()
    return transaction
  },
}
