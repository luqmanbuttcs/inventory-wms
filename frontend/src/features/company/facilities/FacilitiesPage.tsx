import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import { Building, Warehouse } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { useWorkspace } from '@/hooks/useWorkspace'
import { companyPaths } from '@/routes/paths'
import { facilityService } from '@/services/company/facilityService'
import type { FacilityKind, FacilityRow, FacilityStatus, FacilityType } from '@/types/workspace'
import { formatNumber } from '@/utils/format'
import { toOptions } from '@/utils/options'
import { FACILITY_STATUS, FACILITY_TYPE_LABELS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { CapacityBar } from '../components/CapacityBar'
import { FacilityFormModal } from './FacilityFormModal'
import { FacilityStatusDialog } from './FacilityStatusDialog'

/** Set 03, screen 3: every warehouse and branch of the company. */

const PAGE_SIZE = 10

export function FacilitiesPage() {
  const navigate = useNavigate()
  const { can } = usePermissions()
  const { workspace } = useWorkspace()
  // Users limited to assigned facilities can't add new ones (they couldn't see them).
  const canAdd = can('warehouses', 'create') && workspace?.canSeeAllFacilities === true
  const [search, setSearch] = useState('')
  const [type, setType] = useState<FacilityType | ''>('')
  const [status, setStatus] = useState<FacilityStatus | ''>('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<{ open: boolean; kind: FacilityKind; facility: FacilityRow | null }>({
    open: false,
    kind: 'warehouse',
    facility: null,
  })
  const [statusFacility, setStatusFacility] = useState<FacilityRow | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const loadFacilities = useCallback(
    () => facilityService.list({ search: debouncedSearch, type, status, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, type, status, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadFacilities)

  const columns: Column<FacilityRow>[] = [
    {
      header: 'Facility',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-container text-primary">
            {row.kind === 'warehouse' ? (
              <Warehouse className="size-4" aria-hidden="true" />
            ) : (
              <Building className="size-4" aria-hidden="true" />
            )}
          </span>
          <div className="flex flex-col">
            <span className="text-label-lg text-on-surface">{row.name}</span>
            <span className="font-mono text-mono-sm text-on-surface-variant">{row.code}</span>
          </div>
        </div>
      ),
    },
    { header: 'Type', cell: (row) => FACILITY_TYPE_LABELS[row.type] },
    { header: 'City', cell: (row) => row.city },
    { header: 'Manager', cell: (row) => row.managerName ?? <span className="text-on-surface-variant">Unassigned</span> },
    { header: 'Products', cell: (row) => formatNumber(row.snapshot.skuCount), className: 'text-right' },
    { header: 'Capacity Used', cell: (row) => <CapacityBar percent={row.capacityUsedPercent} /> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} styles={FACILITY_STATUS} /> },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => navigate(companyPaths.facilityDetails(row.id))}>
            View
          </Button>
          {can('warehouses', 'update') && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setForm({ open: true, kind: row.kind, facility: row })}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className={row.status === 'active' ? 'text-error hover:bg-error-container' : undefined}
                onClick={() => setStatusFacility(row)}
              >
                {row.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  function resetPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value)
      setPage(1)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, { label: 'Branches & Warehouses' }]}
        title="Branches & Warehouses"
        description="Your warehouses, sales and distribution branches, and who manages each one."
        actions={
          canAdd && (
            <>
              <Button
                variant="secondary"
                leftIcon={<Building className="size-4" aria-hidden="true" />}
                onClick={() => setForm({ open: true, kind: 'branch', facility: null })}
              >
                Add Branch
              </Button>
              <Button
                leftIcon={<Warehouse className="size-4" aria-hidden="true" />}
                onClick={() => setForm({ open: true, kind: 'warehouse', facility: null })}
              >
                Add Warehouse
              </Button>
            </>
          )
        }
      />

      <Card padding="none">
        <TableToolbar search={search} onSearchChange={resetPage(setSearch)} searchPlaceholder="Search by name, code, city or manager…">
          <SelectInput
            aria-label="Filter by type"
            placeholder="All types"
            options={toOptions(FACILITY_TYPE_LABELS)}
            value={type}
            onChange={(event) => resetPage(setType)(event.target.value as FacilityType | '')}
          />
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(FACILITY_STATUS)}
            value={status}
            onChange={(event) => resetPage(setStatus)(event.target.value as FacilityStatus | '')}
          />
        </TableToolbar>
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Branches and warehouses"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(row) => row.id}
              isLoading={isLoading}
              emptyState={
                <EmptyState icon={Warehouse} title="No facilities found" message="Try a different search or clear the filters." />
              }
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="facilities" />
            )}
          </>
        )}
      </Card>

      <FacilityFormModal
        open={form.open}
        kind={form.kind}
        facility={form.facility}
        onClose={() => setForm((current) => ({ ...current, open: false, facility: null }))}
        onSaved={reload}
      />
      <FacilityStatusDialog facility={statusFacility} onClose={() => setStatusFacility(null)} onChanged={reload} />
    </>
  )
}
