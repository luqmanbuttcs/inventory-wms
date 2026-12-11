import { USE_MOCK_API } from '@/config/app'
import { matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, type PlatformStore } from '@/mocks/platformStore'
import type { PagedResult } from '@/types/api'
import type { Invoice, Subscription, SubscriptionListQuery, SubscriptionRow, SubscriptionStatus } from '@/types/billing'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/** Company subscriptions across the platform (Set 02, screen 5). */

function toRow(store: PlatformStore, subscription: Subscription): SubscriptionRow {
  const company = store.companies.find((item) => item.id === subscription.companyId)
  const plan = store.plans.find((item) => item.id === subscription.planId)
  return {
    ...subscription,
    companyName: company?.name ?? 'Unknown company',
    companyCode: company?.code ?? '',
    planName: plan?.name ?? 'Unknown plan',
  }
}

export interface SubscriptionDetails {
  subscription: SubscriptionRow
  invoices: Invoice[]
}

export const subscriptionService = {
  /** GET /platform/subscriptions?search=&status=&billingCycle=&page=&pageSize= */
  async list(query: SubscriptionListQuery): Promise<PagedResult<SubscriptionRow>> {
    if (!USE_MOCK_API) return http.get(`/platform/subscriptions${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('subscriptions', 'view')
    const store = getPlatformStore()
    const rows = store.subscriptions
      .map((subscription) => toRow(store, subscription))
      .filter((row) => matchesSearch(query.search, row.companyName, row.companyCode, row.id, row.planName))
      .filter((row) => !query.status || row.status === query.status)
      .filter((row) => !query.billingCycle || row.billingCycle === query.billingCycle)
      .sort((a, b) => a.renewalDate.localeCompare(b.renewalDate))
    return paginate(rows, query.page, query.pageSize)
  },

  /** All rows matching the filters (no paging), for CSV export. GET /platform/subscriptions/export */
  async exportAll(query: Omit<SubscriptionListQuery, 'page' | 'pageSize'>): Promise<SubscriptionRow[]> {
    if (!USE_MOCK_API) return http.get(`/platform/subscriptions/export${toQueryString(query)}`)
    requirePermission('subscriptions', 'export')
    const result = await subscriptionService.list({ ...query, page: 1, pageSize: Number.MAX_SAFE_INTEGER })
    return result.items
  },

  /** GET /platform/subscriptions/counts -> { active: 10, trial: 2, ... } */
  async statusCounts(): Promise<Record<SubscriptionStatus, number>> {
    if (!USE_MOCK_API) return http.get('/platform/subscriptions/counts')

    await simulateNetworkDelay(250)
    const counts: Record<SubscriptionStatus, number> = { active: 0, trial: 0, past_due: 0, expired: 0, cancelled: 0 }
    for (const subscription of getPlatformStore().subscriptions) counts[subscription.status] += 1
    return counts
  },

  /** GET /platform/subscriptions/:id (by subscription id) */
  async get(subscriptionId: string): Promise<SubscriptionDetails> {
    if (!USE_MOCK_API) return http.get(`/platform/subscriptions/${subscriptionId}`)

    await simulateNetworkDelay(300)
    requirePermission('subscriptions', 'view')
    const store = getPlatformStore()
    const subscription = store.subscriptions.find((item) => item.id === subscriptionId)
    if (!subscription) throw new ApiError('Subscription not found.', 404, 'NOT_FOUND')
    return {
      subscription: toRow(store, subscription),
      invoices: store.invoices
        .filter((invoice) => invoice.subscriptionId === subscriptionId)
        .sort((a, b) => b.issueDate.localeCompare(a.issueDate)),
    }
  },
}
