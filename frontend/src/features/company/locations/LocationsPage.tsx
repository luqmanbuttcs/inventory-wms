import { useCallback, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Boxes, Layers, MapPin, Pencil, Plus, Printer, Warehouse } from 'lucide-react'
import { Checkbox } from '@/components/form/Checkbox'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatCard } from '@/components/ui/StatCard'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { locationService } from '@/services/company/locationService'
import type { BinRow, BinType, LocationStructure, Zone } from '@/types/workspace'
import { formatNumber } from '@/utils/format'
import { toOptions } from '@/utils/options'
import { BIN_TYPE_LABELS, ZONE_TYPE_LABELS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { CapacityBar } from '../components/CapacityBar'
import { BinFormModal } from './BinFormModal'
import { BulkBinsModal } from './BulkBinsModal'
import { RackFormModal } from './RackFormModal'
import { ZoneFormModal } from './ZoneFormModal'

/**
 * Set 03, screen 5: zones, racks and bin locations of one warehouse.
 * Which warehouse: ?warehouse= in the URL, else the one picked in the top bar, else the first warehouse.
 */
export function LocationsPage() {
  const { workspace, selectedFacilityId, selectFacility } = useWorkspace()
  const [searchParams, setSearchParams] = useSearchParams()

  const warehouses = (workspace?.facilities ?? []).filter((facility) => facility.kind === 'warehouse')
  const fromUrl = warehouses.find((facility) => facility.id === searchParams.get('warehouse'))
  const fromTopBar = warehouses.find((facility) => facility.id === selectedFacilityId)
  const warehouse = fromUrl ?? fromTopBar ?? warehouses[0]

  function changeWarehouse(warehouseId: string) {
    setSearchParams({ warehouse: warehouseId }, { replace: true })
    selectFacility(warehouseId) // keep the top-bar picker in step
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, { label: 'Zones & Bin Locations' }]}
        title="Zones, Racks & Bin Locations"
        description="Set up where stock is stored. Each bin gets a code such as A-R02-B08 that is printed as a barcode label."
      />
      {!workspace && <LoadingState label="Loading warehouses…" />}
      {workspace && !warehouse && (
        <EmptyState icon={Warehouse} title="No warehouses yet" message="Add a warehouse first, then set up its zones and bins." />
      )}
      {warehouse && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="location-warehouse" className="text-label-md text-on-surface-variant">
              Warehouse
            </label>
            <SelectInput
              id="location-warehouse"
              className="w-auto min-w-72"
              value={warehouse.id}
              onChange={(event) => changeWarehouse(event.target.value)}
              options={warehouses.map((item) => ({
                value: item.id,
                label: `${item.code} • ${item.name}${item.status === 'inactive' ? ' (inactive)' : ''}`,
              }))}
            />
            {selectedFacilityId !== 'all' && !fromTopBar && !fromUrl && (
              <span className="text-body-sm text-on-surface-variant">Branches have no bin locations, so the first warehouse is shown.</span>
            )}
          </div>
          {/* key: reset filters and selection when the warehouse changes. */}
          <WarehouseLocations key={warehouse.id} warehouseId={warehouse.id} initialSearch={searchParams.get('search') ?? ''} />
        </>
      )}
    </>
  )
}

const PAGE_SIZE = 12

function WarehouseLocations({ warehouseId, initialSearch }: { warehouseId: string; initialSearch: string }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { can } = usePermissions()
  const canCreate = can('warehouses', 'create')
  const canUpdate = can('warehouses', 'update')

  const loadStructure = useCallback(() => locationService.getStructure(warehouseId), [warehouseId])
  const structure = useAsync(loadStructure)

  const [search, setSearch] = useState(initialSearch)
  const [zoneId, setZoneId] = useState('')
  const [type, setType] = useState<BinType | ''>('')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const debouncedSearch = useDebouncedValue(search)
  const loadBins = useCallback(
    () => locationService.listBins({ warehouseId, search: debouncedSearch, zoneId, type, page, pageSize: PAGE_SIZE }),
    [warehouseId, debouncedSearch, zoneId, type, page],
  )
  const bins = useAsync(loadBins)

  // Which pop-up is open.
  const [zoneForm, setZoneForm] = useState<{ open: boolean; zone: Zone | null }>({ open: false, zone: null })
  const [isRackOpen, setIsRackOpen] = useState(false)
  const [binForm, setBinForm] = useState<{ open: boolean; bin: BinRow | null }>({ open: false, bin: null })
  const [isBulkOpen, setIsBulkOpen] = useState(false)
  const [statusBin, setStatusBin] = useState<BinRow | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)

  function reloadAll() {
    structure.reload()
    bins.reload()
  }

  function toggleSelected(binId: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(binId)) next.delete(binId)
      else next.add(binId)
      return next
    })
  }

  const pageRows = bins.data?.items ?? []
  const isPageSelected = pageRows.length > 0 && pageRows.every((bin) => selectedIds.has(bin.id))
  function togglePage() {
    setSelectedIds((current) => {
      const next = new Set(current)
      pageRows.forEach((bin) => (isPageSelected ? next.delete(bin.id) : next.add(bin.id)))
      return next
    })
  }

  function printLabels(binIds: string[]) {
    navigate(PATHS.companyLocationLabels, { state: { binIds } })
  }

  async function printZone(zone: Zone) {
    try {
      const result = await locationService.listBins({ warehouseId, zoneId: zone.id, page: 1, pageSize: 1000 })
      if (result.items.length === 0) toast.info(`Zone ${zone.code} has no bins yet.`)
      else printLabels(result.items.map((bin) => bin.id))
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function changeBinStatus() {
    if (!statusBin) return
    setIsSavingStatus(true)
    try {
      await locationService.setBinActive(statusBin.id, !statusBin.isActive)
      toast.success(`Bin ${statusBin.code} ${statusBin.isActive ? 'deactivated' : 're-activated'}.`)
      setStatusBin(null)
      reloadAll()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSavingStatus(false)
    }
  }

  if (structure.error && !structure.data) return <ErrorState message={structure.error} onRetry={structure.reload} />
  if (!structure.data) return <LoadingState label="Loading locations…" />
  const { zones, racks, totals }: LocationStructure = structure.data
  const firstZoneId = zoneId || zones[0]?.id || ''

  const binColumns: Column<BinRow>[] = [
    {
      header: 'Select',
      hideHeader: true,
      cell: (bin) => (
        <Checkbox
          label={<span className="sr-only">Select {bin.code}</span>}
          checked={selectedIds.has(bin.id)}
          onChange={() => toggleSelected(bin.id)}
        />
      ),
    },
    { header: 'Location Code', cell: (bin) => <span className="font-mono text-label-lg">{bin.code}</span> },
    { header: 'Zone', cell: (bin) => bin.zoneName },
    { header: 'Type', cell: (bin) => BIN_TYPE_LABELS[bin.type] },
    {
      header: 'Capacity',
      cell: (bin) => `${formatNumber(bin.usedUnits)} / ${formatNumber(bin.capacityUnits)}`,
      className: 'text-right whitespace-nowrap',
    },
    { header: 'Used', cell: (bin) => <CapacityBar percent={(bin.usedUnits / bin.capacityUnits) * 100} /> },
    { header: 'Status', cell: (bin) => (bin.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Inactive</Badge>) },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (bin) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => printLabels([bin.id])} aria-label={`Print label for ${bin.code}`}>
            <Printer className="size-4" aria-hidden="true" />
          </Button>
          {canUpdate && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setBinForm({ open: true, bin })}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className={bin.isActive ? 'text-error hover:bg-error-container' : undefined}
                onClick={() => setStatusBin(bin)}
              >
                {bin.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Zones" icon={Layers} value={formatNumber(totals.zones)} />
        <StatCard label="Racks" icon={Boxes} value={formatNumber(totals.racks)} />
        <StatCard label="Bin Locations" icon={MapPin} value={formatNumber(totals.bins)} />
        <StatCard
          label="Capacity Used"
          icon={Warehouse}
          value={totals.capacityUnits ? `${((totals.usedUnits / totals.capacityUnits) * 100).toFixed(1)}%` : '—'}
          hint={`${formatNumber(totals.usedUnits)} of ${formatNumber(totals.capacityUnits)} units`}
        />
      </div>

      <SectionCard
        title="Zones"
        description="Areas of the warehouse. Codes are one or two letters and start every bin code."
        action={
          canCreate && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" disabled={zones.length === 0} onClick={() => setIsRackOpen(true)}>
                Add Rack
              </Button>
              <Button
                size="sm"
                leftIcon={<Plus className="size-3.5" aria-hidden="true" />}
                onClick={() => setZoneForm({ open: true, zone: null })}
              >
                Add Zone
              </Button>
            </div>
          )
        }
      >
        {zones.length === 0 ? (
          <EmptyState icon={Layers} title="No zones yet" message="Add your first zone, e.g. A – Ambient Storage." />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {zones.map((zone) => (
              <li key={zone.id} className="flex flex-col gap-3 rounded-lg border border-outline-variant p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-md bg-surface-container font-mono text-label-lg text-primary">
                      {zone.code}
                    </span>
                    <div>
                      <p className="text-label-lg">{zone.name}</p>
                      <p className="text-body-sm text-on-surface-variant">{ZONE_TYPE_LABELS[zone.type]}</p>
                    </div>
                  </div>
                  {canUpdate && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Edit zone ${zone.code}`}
                      onClick={() => setZoneForm({ open: true, zone })}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  {zone.rackCount} racks • {formatNumber(zone.binCount)} bins
                </p>
                <CapacityBar percent={zone.capacityUnits ? (zone.usedUnits / zone.capacityUnits) * 100 : null} />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setZoneId(zone.id)
                      setPage(1)
                    }}
                  >
                    Show bins
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Printer className="size-3.5" aria-hidden="true" />}
                    onClick={() => printZone(zone)}
                  >
                    Print labels
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <Card padding="none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-4 pt-4 pb-3">
          <div>
            <h2 className="text-title-md">Bin Locations</h2>
            <p className="text-body-sm text-on-surface-variant">Tick bins to print their labels together.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={pageRows.length === 0} onClick={togglePage}>
              {isPageSelected ? 'Unselect page' : 'Select page'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={selectedIds.size === 0}
              leftIcon={<Printer className="size-3.5" aria-hidden="true" />}
              onClick={() => printLabels([...selectedIds])}
            >
              Print Labels{selectedIds.size ? ` (${selectedIds.size})` : ''}
            </Button>
            {canCreate && (
              <>
                <Button size="sm" variant="secondary" disabled={racks.length === 0} onClick={() => setBinForm({ open: true, bin: null })}>
                  Add Bin
                </Button>
                <Button size="sm" disabled={zones.length === 0} onClick={() => setIsBulkOpen(true)}>
                  Bulk Create
                </Button>
              </>
            )}
          </div>
        </div>
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search location code, e.g. A-R02…"
        >
          <SelectInput
            aria-label="Filter by zone"
            placeholder="All zones"
            options={zones.map((zone) => ({ value: zone.id, label: `${zone.code} – ${zone.name}` }))}
            value={zoneId}
            onChange={(event) => {
              setZoneId(event.target.value)
              setPage(1)
            }}
          />
          <SelectInput
            aria-label="Filter by bin type"
            placeholder="All bin types"
            options={toOptions(BIN_TYPE_LABELS)}
            value={type}
            onChange={(event) => {
              setType(event.target.value as BinType | '')
              setPage(1)
            }}
          />
        </TableToolbar>
        {bins.error ? (
          <ErrorState message={bins.error} onRetry={bins.reload} />
        ) : (
          <>
            <DataTable
              caption="Bin locations"
              columns={binColumns}
              rows={pageRows}
              getRowId={(bin) => bin.id}
              isLoading={bins.isLoading}
              emptyState={<EmptyState icon={MapPin} title="No bins found" message="Try another search, or create bins for a zone." />}
            />
            {bins.data && bins.data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={bins.data.total} onPageChange={setPage} itemLabel="bins" />
            )}
          </>
        )}
      </Card>

      <ZoneFormModal
        open={zoneForm.open}
        warehouseId={warehouseId}
        zone={zoneForm.zone}
        onClose={() => setZoneForm({ open: false, zone: null })}
        onSaved={reloadAll}
      />
      <RackFormModal
        open={isRackOpen}
        zones={zones}
        racks={racks}
        defaultZoneId={firstZoneId}
        onClose={() => setIsRackOpen(false)}
        onSaved={reloadAll}
      />
      <BinFormModal
        open={binForm.open}
        bin={binForm.bin}
        zones={zones}
        racks={racks}
        onClose={() => setBinForm({ open: false, bin: null })}
        onSaved={reloadAll}
      />
      <BulkBinsModal
        open={isBulkOpen}
        zones={zones}
        racks={racks}
        defaultZoneId={firstZoneId}
        onClose={() => setIsBulkOpen(false)}
        onSaved={reloadAll}
      />
      <ConfirmDialog
        open={statusBin !== null}
        title={statusBin?.isActive ? `Deactivate bin ${statusBin.code}?` : `Re-activate bin ${statusBin?.code}?`}
        message={
          statusBin?.isActive
            ? 'Stock can no longer be put away here. Only empty bins can be deactivated.'
            : 'The bin can be used for put-away again.'
        }
        confirmLabel={statusBin?.isActive ? 'Deactivate bin' : 'Re-activate bin'}
        tone={statusBin?.isActive ? 'danger' : 'primary'}
        isLoading={isSavingStatus}
        onConfirm={changeBinStatus}
        onClose={() => setStatusBin(null)}
      />
    </>
  )
}
