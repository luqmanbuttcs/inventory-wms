import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { AlertTriangle, ArrowDownToLine, Boxes, ClipboardList, PackageCheck, RefreshCw, Settings2, UserPlus, Warehouse } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { ActivityFeed } from '@/components/ui/ActivityFeed'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatCard } from '@/components/ui/StatCard'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useWorkspace } from '@/hooks/useWorkspace'
import { PATHS, companyPaths } from '@/routes/paths'
import { companyDashboardService } from '@/services/company/companyDashboardService'
import type { WarehouseComparisonRow } from '@/types/workspace'
import { formatCompact, formatCurrency, formatNumber } from '@/utils/format'
import { COMPANY_ACTIVITY_ICONS, COSTING_METHODS } from '../companyOptions'
import { CapacityBar } from '../components/CapacityBar'
import { StockByFacilityChart } from './StockByFacilityChart'

/**
 * Set 03, screen 1: Company Admin dashboard.
 * The cards follow the warehouse/branch picked in the top bar; the comparison
 * table always lists every facility so the selected one can be compared.
 */

/** "+4.2% vs last month" / "-1.3% vs last month" */
function changeText(current: number, previous: number, suffix: string): string {
  if (previous === 0) return `No data for ${suffix}`
  const change = ((current - previous) / previous) * 100
  return `${change >= 0 ? '+' : ''}${change.toFixed(1)}% vs ${suffix}`
}

export function CompanyDashboardPage() {
  const navigate = useNavigate()
  const { can } = usePermissions()
  const { workspace, selectedFacilityId, selectFacility } = useWorkspace()

  const loadSummary = useCallback(() => companyDashboardService.getSummary(selectedFacilityId), [selectedFacilityId])
  const { data: summary, error, reload } = useAsync(loadSummary)

  const selectedFacility = workspace?.facilities.find((facility) => facility.id === selectedFacilityId)
  const scopeLabel = selectedFacility
    ? `${selectedFacility.code} • ${selectedFacility.name}`
    : workspace?.canSeeAllFacilities === false
      ? 'all your facilities'
      : 'all facilities'

  const columns: Column<WarehouseComparisonRow>[] = [
    {
      header: 'Facility',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="text-label-lg text-on-surface">{row.name}</span>
          <span className="font-mono text-mono-sm text-on-surface-variant">{row.code}</span>
        </div>
      ),
    },
    { header: 'Manager', cell: (row) => row.managerName ?? <span className="text-on-surface-variant">Unassigned</span> },
    { header: 'SKUs', cell: (row) => formatNumber(row.skuCount), className: 'text-right' },
    { header: 'Capacity Used', cell: (row) => <CapacityBar percent={row.capacityUsedPercent} /> },
    { header: 'Stock Value', cell: (row) => formatCurrency(row.stockValue), className: 'text-right whitespace-nowrap' },
    { header: 'Open Picks', cell: (row) => formatNumber(row.openPicks), className: 'text-right' },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Dashboard' }]}
        title="Operations Dashboard"
        description={`Stock value, order queues and warehouse performance across ${workspace?.company.name ?? 'your company'}`}
        actions={
          <>
            {can('staff', 'create') && (
              <ButtonLink to={PATHS.companyStaff} variant="secondary" leftIcon={<UserPlus className="size-4" aria-hidden="true" />}>
                Invite Staff
              </ButtonLink>
            )}
            {can('warehouses', 'view') && (
              <ButtonLink to={PATHS.companyFacilities} leftIcon={<Warehouse className="size-4" aria-hidden="true" />}>
                Manage Warehouses
              </ButtonLink>
            )}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant" aria-live="polite">
        <span>
          Showing figures for <strong className="text-on-surface">{scopeLabel}</strong>.
        </span>
        {selectedFacility && (
          <button type="button" onClick={() => selectFacility('all')} className="text-label-md text-primary hover:underline">
            Show all facilities
          </button>
        )}
        {!selectedFacility && <span>Pick a warehouse or branch in the top bar to focus on it.</span>}
      </div>

      {error && !summary && <ErrorState message={error} onRetry={reload} />}
      {!summary && !error && <LoadingState label="Loading dashboard…" />}

      {summary && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard
              label="Total Stock Value"
              icon={Boxes}
              value={`Rs ${formatCompact(summary.stockValue)}`}
              hint={changeText(summary.stockValue, summary.stockValueLastMonth, 'last month')}
            />
            <StatCard
              label="Low / Out of Stock"
              icon={AlertTriangle}
              value={`${formatNumber(summary.lowStockCount)} / ${formatNumber(summary.outOfStockCount)}`}
              hint={`${summary.outOfStockCount} products out of stock`}
            />
            <StatCard
              label="Pending Purchase Orders"
              icon={ClipboardList}
              value={formatNumber(summary.pendingPurchaseOrders)}
              hint={`Rs ${formatCompact(summary.pendingPurchaseValue)} inbound`}
            />
            <StatCard
              label="Sales Orders to Fulfil"
              icon={PackageCheck}
              value={formatNumber(summary.salesOrdersToFulfil)}
              hint={`${summary.readyToPack} ready to pack`}
            />
            <StatCard
              label="Received Today"
              icon={ArrowDownToLine}
              value={`${formatNumber(summary.receivedTodayUnits)} units`}
              hint={`Across ${summary.receivedTodayGrns} goods receipt${summary.receivedTodayGrns === 1 ? '' : 's'}`}
            />
            <StatCard
              label="Inventory Turnover"
              icon={RefreshCw}
              value={`${summary.turnover.toFixed(1)}×`}
              hint={`${summary.turnover >= summary.turnoverLastYear ? '+' : ''}${(summary.turnover - summary.turnoverLastYear).toFixed(1)}× vs last year`}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <SectionCard
              className="xl:col-span-2"
              title="Stock Value by Facility"
              description={`Valued using ${COSTING_METHODS[summary.costingMethod].label.split(' (')[0]} costing.`}
              action={
                can('settings', 'view') && (
                  <ButtonLink
                    to={PATHS.companyRules}
                    size="sm"
                    variant="ghost"
                    leftIcon={<Settings2 className="size-3.5" aria-hidden="true" />}
                  >
                    Costing rules
                  </ButtonLink>
                )
              }
            >
              <StockByFacilityChart rows={summary.comparison} selectedFacilityId={selectedFacilityId} />
            </SectionCard>

            <SectionCard
              title="Recent Activities"
              description={selectedFacility ? `At ${selectedFacility.code} and company-wide` : 'Across the company'}
            >
              <ActivityFeed events={summary.recentActivity} icons={COMPANY_ACTIVITY_ICONS} emptyText="No activity yet for this facility." />
            </SectionCard>
          </div>

          <SectionCard
            flush
            title="Warehouse Comparison"
            description="Every active warehouse and branch. Click a row for its details."
            action={
              can('warehouses', 'view') && (
                <ButtonLink to={PATHS.companyFacilities} size="sm" variant="ghost">
                  Manage warehouses
                </ButtonLink>
              )
            }
          >
            <DataTable
              caption="Warehouse comparison"
              columns={columns}
              rows={summary.comparison}
              getRowId={(row) => row.id}
              selectedRowId={selectedFacilityId}
              onRowClick={can('warehouses', 'view') ? (row) => navigate(companyPaths.facilityDetails(row.id)) : undefined}
              emptyState={<EmptyState icon={Warehouse} title="No active facilities" message="Add a warehouse to start tracking stock." />}
            />
          </SectionCard>
        </>
      )}
    </>
  )
}
