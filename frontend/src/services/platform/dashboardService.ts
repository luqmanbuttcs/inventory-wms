import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore } from '@/mocks/platformStore'
import type { MonthlyRevenue, PlatformDashboardSummary } from '@/types/platform'
import { http } from '../api/httpClient'

/**
 * Platform-wide numbers for the Super Admin dashboard (Set 02, screen 1).
 * Everything is calculated from the same records the other screens show.
 */

const DAY_MS = 24 * 60 * 60 * 1000
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The last `count` months, oldest first, e.g. ["2026-07", ..., "2026-12"]. */
function lastMonths(count: number): MonthlyRevenue[] {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (count - 1 - index), 1)
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
    return { month, label, revenue: 0 }
  })
}

export const dashboardService = {
  /** GET /platform/dashboard?months=6 */
  async getSummary(months: number): Promise<PlatformDashboardSummary> {
    if (!USE_MOCK_API) return http.get(`/platform/dashboard?months=${months}`)

    await simulateNetworkDelay(500)
    const store = getPlatformStore()
    const { companies, subscriptions, invoices, plans } = store

    // Net revenue per month = invoices paid that month (refunded ones are left out).
    // Shift the paid date by +5 hours so months follow Pakistan time.
    const series = lastMonths(Math.max(months, 2))
    for (const invoice of invoices) {
      if (invoice.status !== 'paid' || !invoice.paidAt) continue
      const paidMonth = new Date(new Date(invoice.paidAt).getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 7)
      const bucket = series.find((item) => item.month === paidMonth)
      if (bucket) bucket.revenue += invoice.subtotal
    }
    const thisMonth = series[series.length - 1].revenue
    const lastMonth = series[series.length - 2].revenue

    const thirtyDaysAgo = Date.now() - 30 * DAY_MS

    return {
      totalCompanies: companies.length,
      activeCompanies: companies.filter((company) => company.status === 'active').length,
      pendingCompanies: companies.filter((company) => company.status === 'pending').length,
      suspendedCompanies: companies.filter((company) => company.status === 'suspended').length,
      newCompaniesLast30Days: companies.filter((company) => new Date(company.registeredAt).getTime() >= thirtyDaysAgo).length,
      totalWarehouses: companies.reduce((sum, company) => sum + company.warehouses.length, 0),
      totalProducts: companies.reduce((sum, company) => sum + company.productCount, 0),
      activeSubscriptions: subscriptions.filter((subscription) => subscription.status === 'active').length,
      trialSubscriptions: subscriptions.filter((subscription) => subscription.status === 'trial').length,
      revenueThisMonth: thisMonth,
      revenueLastMonth: lastMonth,
      revenueByMonth: series.slice(-months),
      companiesByPlan: plans.map((plan) => ({
        planId: plan.id,
        planName: plan.name,
        count: companies.filter((company) => company.planId === plan.id).length,
      })),
      recentActivity: store.activity.slice(0, 6),
      latestRegistrations: [...companies]
        .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
        .slice(0, 5)
        .map((company) => ({ ...company, planName: plans.find((plan) => plan.id === company.planId)?.name ?? 'No plan' })),
    }
  },
}
