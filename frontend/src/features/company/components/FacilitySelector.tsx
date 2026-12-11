import { Warehouse } from 'lucide-react'
import { inputClasses } from '@/components/form/inputStyles'
import { useWorkspace } from '@/hooks/useWorkspace'

/**
 * Top-bar picker: "All facilities" or one warehouse/branch.
 * Pages that show warehouse-specific data (dashboard, staff filter, locations)
 * read the choice with useWorkspace().selectedFacilityId.
 */
export function FacilitySelector() {
  const { workspace, selectedFacilityId, selectFacility } = useWorkspace()
  const facilities = workspace?.facilities.filter((facility) => facility.status === 'active') ?? []
  const warehouses = facilities.filter((facility) => facility.kind === 'warehouse')
  const branches = facilities.filter((facility) => facility.kind === 'branch')

  return (
    <div className="relative hidden w-56 shrink-0 sm:block xl:w-64">
      <Warehouse
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
        aria-hidden="true"
      />
      <select
        aria-label="Select warehouse or branch"
        value={selectedFacilityId}
        onChange={(event) => selectFacility(event.target.value)}
        className={inputClasses(false, 'appearance-auto truncate py-1.5 pl-9 text-label-lg')}
      >
        <option value="all">All facilities ({facilities.length})</option>
        {warehouses.length > 0 && (
          <optgroup label="Warehouses">
            {warehouses.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {facility.code} • {facility.name}
              </option>
            ))}
          </optgroup>
        )}
        {branches.length > 0 && (
          <optgroup label="Branches">
            {branches.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {facility.code} • {facility.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  )
}
