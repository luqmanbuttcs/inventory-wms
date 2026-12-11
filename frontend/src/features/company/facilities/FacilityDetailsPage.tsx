import { useCallback, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Building, MapPin, Pencil, Power, Warehouse } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { ActivityFeed } from '@/components/ui/ActivityFeed'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/DataStates'
import { DetailList } from '@/components/ui/DetailList'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Tabs } from '@/components/ui/Tabs'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS, companyPaths } from '@/routes/paths'
import { facilityService } from '@/services/company/facilityService'
import type { FacilityDetails, ZoneUsage } from '@/types/workspace'
import { formatCompact, formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { COMPANY_ACTIVITY_ICONS, FACILITY_STATUS, FACILITY_TYPE_LABELS, STAFF_STATUS, ZONE_TYPE_LABELS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { CapacityBar } from '../components/CapacityBar'
import { FacilityFormModal } from './FacilityFormModal'
import { FacilityStatusDialog } from './FacilityStatusDialog'

/** Set 03, screen 4: one warehouse or branch, with tabs. The open tab is kept in the URL (?tab=stock). */

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'locations', label: 'Locations' },
  { id: 'stock', label: 'Stock' },
  { id: 'staff', label: 'Staff' },
  { id: 'activity', label: 'Activity' },
]

export function FacilityDetailsPage() {
  const { facilityId = '' } = useParams()
  const loadDetails = useCallback(() => facilityService.get(facilityId), [facilityId])
  const { data: details, error, reload } = useAsync(loadDetails)

  const crumbs = [COMPANY_CRUMB, { label: 'Branches & Warehouses', to: PATHS.companyFacilities }]

  if (error && !details) {
    return (
      <>
        <PageHeader breadcrumbs={[...crumbs, { label: 'Not available' }]} title="Facility not available" />
        <EmptyState
          icon={Warehouse}
          title={error}
          message="It may have been removed, or it isn't one of the facilities you are assigned to."
          action={
            <div className="flex gap-2">
              <ButtonLink to={PATHS.companyFacilities} variant="secondary">
                Back to Branches & Warehouses
              </ButtonLink>
              <Button variant="ghost" onClick={reload}>
                Try again
              </Button>
            </div>
          }
        />
      </>
    )
  }
  if (!details) return <LoadingState label="Loading facility…" />
  return <FacilityDetailsView details={details} crumbs={crumbs} onChanged={reload} />
}

interface ViewProps {
  details: FacilityDetails
  crumbs: Array<{ label: string; to?: string }>
  onChanged: () => void
}

function FacilityDetailsView({ details, crumbs, onChanged }: ViewProps) {
  const { can } = usePermissions()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isStatusOpen, setIsStatusOpen] = useState(false)
  const { facility } = details
  const snapshot = facility.snapshot
  const activeTab = TABS.some((tab) => tab.id === searchParams.get('tab')) ? (searchParams.get('tab') as string) : 'overview'
  const isWarehouse = facility.kind === 'warehouse'

  return (
    <>
      <PageHeader
        breadcrumbs={[...crumbs, { label: facility.name }]}
        title={facility.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{facility.code}</span>
            <span aria-hidden="true">•</span>
            {FACILITY_TYPE_LABELS[facility.type]}
            <span aria-hidden="true">•</span>
            {facility.city}
            <StatusBadge status={facility.status} styles={FACILITY_STATUS} />
          </span>
        }
        actions={
          can('warehouses', 'update') && (
            <>
              <Button variant="secondary" leftIcon={<Power className="size-4" aria-hidden="true" />} onClick={() => setIsStatusOpen(true)}>
                {facility.status === 'active' ? 'Deactivate' : 'Re-activate'}
              </Button>
              <Button leftIcon={<Pencil className="size-4" aria-hidden="true" />} onClick={() => setIsEditOpen(true)}>
                Edit
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Stock Value"
          icon={Warehouse}
          value={`Rs ${formatCompact(snapshot.stockValue)}`}
          hint={`${formatNumber(snapshot.skuCount)} products in stock`}
        />
        <StatCard
          label="Capacity Used"
          icon={MapPin}
          value={facility.capacityUsedPercent === null ? '—' : `${facility.capacityUsedPercent.toFixed(1)}%`}
          hint={isWarehouse ? `${facility.zoneCount} zones • ${formatNumber(facility.binCount)} bins` : 'Branches have no bin locations'}
        />
        <StatCard
          label="Low / Out of Stock"
          icon={Building}
          value={`${snapshot.lowStockCount} / ${snapshot.outOfStockCount}`}
          hint="Products below reorder point / at zero"
        />
        <StatCard
          label="Open Picks"
          icon={Building}
          value={formatNumber(snapshot.openPicks)}
          hint={`${snapshot.salesOrdersToFulfil} sales orders to fulfil`}
        />
      </div>

      <div className="flex flex-col gap-4">
        <Tabs
          tabs={TABS}
          activeId={activeTab}
          onChange={(id) => setSearchParams({ tab: id }, { replace: true })}
          idPrefix="facility"
          label="Facility sections"
        />
        <div role="tabpanel" id={`facility-panel-${activeTab}`} aria-labelledby={`facility-tab-${activeTab}`}>
          {activeTab === 'overview' && <OverviewTab details={details} />}
          {activeTab === 'locations' && <LocationsTab details={details} />}
          {activeTab === 'stock' && <StockTab details={details} />}
          {activeTab === 'staff' && <StaffTab details={details} />}
          {activeTab === 'activity' && (
            <SectionCard title="Recent Activity">
              <ActivityFeed events={details.activity} icons={COMPANY_ACTIVITY_ICONS} emptyText="No activity recorded here yet." />
            </SectionCard>
          )}
        </div>
      </div>

      <FacilityFormModal
        open={isEditOpen}
        kind={facility.kind}
        facility={facility}
        onClose={() => setIsEditOpen(false)}
        onSaved={onChanged}
      />
      <FacilityStatusDialog facility={isStatusOpen ? facility : null} onClose={() => setIsStatusOpen(false)} onChanged={onChanged} />
    </>
  )
}

function OverviewTab({ details }: { details: FacilityDetails }) {
  const { facility } = details
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <SectionCard title="Profile">
        <DetailList
          items={[
            { label: 'Code', value: <span className="font-mono">{facility.code}</span> },
            { label: 'Type', value: FACILITY_TYPE_LABELS[facility.type] },
            { label: 'Address', value: facility.address },
            { label: 'City / Province', value: `${facility.city}, ${facility.province}` },
            { label: 'Phone', value: facility.phone },
            { label: 'Opening hours', value: facility.openingHours || '—' },
            { label: 'Added on', value: formatDate(facility.createdAt) },
          ]}
        />
      </SectionCard>
      <div className="flex flex-col gap-6">
        <SectionCard title="Manager">
          {facility.managerName ? (
            <DetailList
              items={[
                { label: 'Name', value: facility.managerName },
                { label: 'Role', value: details.staff.find((member) => member.isManager)?.roleName ?? '—' },
                { label: 'Email', value: details.staff.find((member) => member.isManager)?.email ?? '—' },
              ]}
            />
          ) : (
            <p className="text-body-sm text-on-surface-variant">No manager assigned. Edit the facility to choose one.</p>
          )}
        </SectionCard>
        <SectionCard title={facility.kind === 'warehouse' ? 'Branches Supplied' : 'Supplied By'}>
          {facility.kind === 'branch' ? (
            <p className="text-body-md">
              {details.supplyWarehouseName ?? <span className="text-on-surface-variant">No supply warehouse set.</span>}
            </p>
          ) : details.suppliedBranches.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant">This warehouse does not supply any branch.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {details.suppliedBranches.map((branch) => (
                <li key={branch.id}>
                  <Link to={companyPaths.facilityDetails(branch.id)} className="text-body-md text-primary hover:underline">
                    <span className="font-mono">{branch.code}</span> • {branch.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  )
}

function LocationsTab({ details }: { details: FacilityDetails }) {
  const { can } = usePermissions()
  const { facility } = details
  if (facility.kind === 'branch') {
    return (
      <EmptyState
        icon={MapPin}
        title="Branches don't use bin locations"
        message="Stock at a branch is tracked as a single shop-floor location. Zones, racks and bins are set up for warehouses."
      />
    )
  }
  const columns: Column<ZoneUsage>[] = [
    {
      header: 'Zone',
      cell: (zone) => (
        <div className="flex flex-col">
          <span className="text-label-lg">{zone.name}</span>
          <span className="font-mono text-mono-sm text-on-surface-variant">Zone {zone.code}</span>
        </div>
      ),
    },
    { header: 'Type', cell: (zone) => ZONE_TYPE_LABELS[zone.type] },
    { header: 'Racks', cell: (zone) => zone.rackCount, className: 'text-right' },
    { header: 'Bins', cell: (zone) => zone.binCount, className: 'text-right' },
    {
      header: 'Capacity Used',
      cell: (zone) => <CapacityBar percent={zone.capacityUnits ? (zone.usedUnits / zone.capacityUnits) * 100 : null} />,
    },
    { header: 'Status', cell: (zone) => (zone.isActive ? 'Active' : 'Inactive') },
  ]
  return (
    <SectionCard
      flush
      title="Zones"
      description="Capacity is counted in storage units (e.g. cartons or pallet spaces)."
      action={
        can('warehouses', 'view') && (
          <ButtonLink to={`${PATHS.companyLocations}?warehouse=${facility.id}`} size="sm" variant="secondary">
            Manage zones & bins
          </ButtonLink>
        )
      }
    >
      <DataTable
        caption="Zones in this warehouse"
        columns={columns}
        rows={details.zones}
        getRowId={(zone) => zone.id}
        emptyState={<EmptyState icon={MapPin} title="No zones yet" message="Set up zones, racks and bins to start putting stock away." />}
      />
    </SectionCard>
  )
}

function StockTab({ details }: { details: FacilityDetails }) {
  const { snapshot } = details.facility
  const total = details.stockByCategory.reduce((sum, row) => sum + row.value, 0)
  const largest = Math.max(...details.stockByCategory.map((row) => row.value), 1)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SectionCard
        className="lg:col-span-2"
        title="Stock Value by Category"
        description="Product-level stock arrives with the Inventory module (Set 05)."
      >
        {total === 0 ? (
          <p className="py-6 text-center text-body-sm text-on-surface-variant">No stock here yet.</p>
        ) : (
          <ul className="flex flex-col gap-3" aria-label="Stock value by category">
            {details.stockByCategory.map((row) => (
              <li key={row.categoryId} className="flex flex-col gap-1">
                <div className="flex justify-between gap-3 text-body-sm">
                  <span>{row.categoryName}</span>
                  <span className="text-on-surface-variant">
                    <span className="font-mono text-on-surface">{formatCurrency(row.value)}</span> ({((row.value / total) * 100).toFixed(0)}
                    %)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-low" aria-hidden="true">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max((row.value / largest) * 100, 1)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
      <SectionCard title="Stock Counts">
        <DetailList
          items={[
            { label: 'Products in stock', value: formatNumber(snapshot.skuCount) },
            { label: 'Low stock', value: formatNumber(snapshot.lowStockCount) },
            { label: 'Out of stock', value: formatNumber(snapshot.outOfStockCount) },
            {
              label: 'Pending purchase orders',
              value: `${snapshot.pendingPurchaseOrders} (${formatCurrency(snapshot.pendingPurchaseValue)})`,
            },
            { label: 'Received today', value: `${formatNumber(snapshot.receivedTodayUnits)} units` },
            { label: 'Inventory turnover', value: `${snapshot.turnover.toFixed(1)}× a year` },
          ]}
        />
      </SectionCard>
    </div>
  )
}

function StaffTab({ details }: { details: FacilityDetails }) {
  const { can } = usePermissions()
  type StaffRow = FacilityDetails['staff'][number]
  const columns: Column<StaffRow>[] = [
    {
      header: 'Name',
      cell: (member) => (
        <div className="flex flex-col">
          <span className="text-label-lg">
            {member.fullName}
            {member.isManager && <span className="ml-2 rounded-full bg-surface-container px-2 text-label-sm text-primary">Manager</span>}
          </span>
          <span className="text-body-sm text-on-surface-variant">{member.email}</span>
        </div>
      ),
    },
    { header: 'Role', cell: (member) => member.roleName },
    { header: 'Status', cell: (member) => <StatusBadge status={member.status} styles={STAFF_STATUS} /> },
  ]
  return (
    <SectionCard
      flush
      title="Staff"
      description="People assigned to this facility. Staff with access to every facility are not listed."
      action={
        can('staff', 'view') && (
          <ButtonLink to={PATHS.companyStaff} size="sm" variant="secondary">
            Manage staff
          </ButtonLink>
        )
      }
    >
      <DataTable
        caption="Staff at this facility"
        columns={columns}
        rows={details.staff}
        getRowId={(member) => member.id}
        emptyState={<EmptyState icon={Building} title="No staff assigned" message="Assign staff to this facility from the Staff page." />}
      />
    </SectionCard>
  )
}
