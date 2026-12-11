import { ApiError } from '@/services/api/apiError'
import type { Facility, FacilityRow, ZoneUsage } from '@/types/workspace'
import { readSession } from './mockServer'
import type { WorkspaceData } from './workspaceStore'

/**
 * Read helpers shared by the mock company services.
 * In the real backend these would be database queries.
 */

/** The signed-in staff member's record in this workspace. */
export function currentStaff(workspace: WorkspaceData) {
  const userId = readSession()?.user.id
  return workspace.staff.find((member) => member.id === userId)
}

/**
 * Facilities the signed-in user may see.
 * Roles with "assigned" scope only see the facilities their staff record lists;
 * the backend must apply the same rule to every query.
 */
export function visibleFacilities(workspace: WorkspaceData): Facility[] {
  const member = currentStaff(workspace)
  const role = workspace.roles.find((item) => item.id === member?.roleId)
  if (!member || !role) return []
  if (role.warehouseScope === 'all' || member.facilityIds.length === 0) return workspace.facilities
  return workspace.facilities.filter((facility) => member.facilityIds.includes(facility.id))
}

/** True when the signed-in user can see every warehouse and branch (not only assigned ones). */
export function canSeeAllFacilities(workspace: WorkspaceData): boolean {
  const member = currentStaff(workspace)
  const role = workspace.roles.find((item) => item.id === member?.roleId)
  return Boolean(member && role && (role.warehouseScope === 'all' || member.facilityIds.length === 0))
}

/**
 * Staff the signed-in user may see: everyone for company-wide users,
 * otherwise only people who work at one of the user's facilities.
 */
export function visibleStaff(workspace: WorkspaceData) {
  if (canSeeAllFacilities(workspace)) return workspace.staff
  const facilityIds = new Set(visibleFacilities(workspace).map((facility) => facility.id))
  return workspace.staff.filter((member) => member.facilityIds.some((id) => facilityIds.has(id)))
}

/** A facility the user may see, or a 404 (never reveal records the user can't open). */
export function findVisibleFacility(workspace: WorkspaceData, facilityId: string): Facility {
  const facility = visibleFacilities(workspace).find((item) => item.id === facilityId)
  if (!facility) throw new ApiError('Warehouse or branch not found.', 404, 'NOT_FOUND')
  return facility
}

export function staffName(workspace: WorkspaceData, staffId: string | null): string | null {
  return workspace.staff.find((member) => member.id === staffId)?.fullName ?? null
}

/** Zones of one warehouse with their rack/bin counts and fill level. */
export function zoneUsage(workspace: WorkspaceData, warehouseId: string): ZoneUsage[] {
  return workspace.zones
    .filter((zone) => zone.warehouseId === warehouseId)
    .map((zone) => {
      const bins = workspace.bins.filter((bin) => bin.zoneId === zone.id && bin.isActive)
      return {
        ...zone,
        rackCount: workspace.racks.filter((rack) => rack.zoneId === zone.id).length,
        binCount: bins.length,
        capacityUnits: bins.reduce((sum, bin) => sum + bin.capacityUnits, 0),
        usedUnits: bins.reduce((sum, bin) => sum + bin.usedUnits, 0),
      }
    })
    .sort((a, b) => a.code.localeCompare(b.code))
}

/** Used capacity of a facility's active bins (%), or null if it has no bins. */
export function capacityUsedPercent(workspace: WorkspaceData, facilityId: string): number | null {
  const bins = workspace.bins.filter((bin) => bin.warehouseId === facilityId && bin.isActive)
  const capacity = bins.reduce((sum, bin) => sum + bin.capacityUnits, 0)
  if (capacity === 0) return null
  return Math.round((bins.reduce((sum, bin) => sum + bin.usedUnits, 0) / capacity) * 1000) / 10
}

export function toFacilityRow(workspace: WorkspaceData, facility: Facility): FacilityRow {
  return {
    ...facility,
    managerName: staffName(workspace, facility.managerId),
    capacityUsedPercent: capacityUsedPercent(workspace, facility.id),
    zoneCount: workspace.zones.filter((zone) => zone.warehouseId === facility.id).length,
    binCount: workspace.bins.filter((bin) => bin.warehouseId === facility.id && bin.isActive).length,
  }
}

/** "All facilities" or "WH-LHE-01 • Lahore Main Warehouse" (+ "and 2 more"). */
export function facilityLabel(workspace: WorkspaceData, facilityIds: string[]): string {
  if (facilityIds.length === 0) return 'All facilities'
  const names = facilityIds
    .map((id) => workspace.facilities.find((facility) => facility.id === id))
    .filter((facility): facility is Facility => Boolean(facility))
    .map((facility) => `${facility.code} • ${facility.name}`)
  return names.length > 1 ? `${names[0]} and ${names.length - 1} more` : (names[0] ?? 'All facilities')
}
