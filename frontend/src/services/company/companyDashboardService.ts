import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { capacityUsedPercent, findVisibleFacility, staffName, visibleFacilities } from '@/mocks/workspaceQueries'
import { requireWorkspace } from '@/mocks/workspaceStore'
import type { CompanyDashboardSummary, InventorySnapshot } from '@/types/workspace'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/** Company Admin dashboard (Set 03, screen 1). */

/** Add up the stock figures of several facilities. */
function sumSnapshots(snapshots: InventorySnapshot[]) {
  const total = (key: keyof Omit<InventorySnapshot, 'stockByCategory' | 'turnover' | 'turnoverLastYear'>) =>
    snapshots.reduce((sum, snapshot) => sum + snapshot[key], 0)
  // Turnover is a rate, so combine it weighted by stock value instead of adding it up.
  const stockValue = total('stockValue')
  const weighted = (key: 'turnover' | 'turnoverLastYear') =>
    stockValue === 0
      ? 0
      : Math.round((snapshots.reduce((sum, snapshot) => sum + snapshot[key] * snapshot.stockValue, 0) / stockValue) * 10) / 10
  return {
    stockValue,
    stockValueLastMonth: total('stockValueLastMonth'),
    lowStockCount: total('lowStockCount'),
    outOfStockCount: total('outOfStockCount'),
    pendingPurchaseOrders: total('pendingPurchaseOrders'),
    pendingPurchaseValue: total('pendingPurchaseValue'),
    salesOrdersToFulfil: total('salesOrdersToFulfil'),
    readyToPack: total('readyToPack'),
    receivedTodayUnits: total('receivedTodayUnits'),
    receivedTodayGrns: total('receivedTodayGrns'),
    turnover: weighted('turnover'),
    turnoverLastYear: weighted('turnoverLastYear'),
  }
}

export const companyDashboardService = {
  /**
   * GET /company/dashboard?facilityId=
   * facilityId 'all' = every facility the user may see.
   */
  async getSummary(facilityId: string): Promise<CompanyDashboardSummary> {
    if (!USE_MOCK_API) return http.get(`/company/dashboard${toQueryString({ facilityId })}`)

    await simulateNetworkDelay(400)
    const { workspace } = requireWorkspace()
    const visible = visibleFacilities(workspace)
    const scope = facilityId === 'all' ? visible : [findVisibleFacility(workspace, facilityId)]
    const scopeIds = new Set(scope.map((facility) => facility.id))

    return {
      ...sumSnapshots(scope.map((facility) => facility.snapshot)),
      costingMethod: workspace.rules.inventory.costingMethod,
      // The comparison always shows every visible facility, so the selected one can be compared with the rest.
      comparison: visible
        .filter((facility) => facility.status === 'active')
        .map((facility) => ({
          id: facility.id,
          code: facility.code,
          name: facility.name,
          kind: facility.kind,
          managerName: staffName(workspace, facility.managerId),
          skuCount: facility.snapshot.skuCount,
          capacityUsedPercent: capacityUsedPercent(workspace, facility.id),
          stockValue: facility.snapshot.stockValue,
          openPicks: facility.snapshot.openPicks,
        }))
        .sort((a, b) => b.stockValue - a.stockValue),
      recentActivity: workspace.activity
        .filter((event) => facilityId === 'all' || event.facilityId === null || scopeIds.has(event.facilityId))
        .slice(0, 8),
    }
  },
}
