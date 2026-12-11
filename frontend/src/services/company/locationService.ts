import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { findVisibleFacility, zoneUsage } from '@/mocks/workspaceQueries'
import { logCompanyActivity, requireWorkspace, type WorkspaceData } from '@/mocks/workspaceStore'
import type { PagedResult } from '@/types/api'
import type {
  Bin,
  BinInput,
  BinListQuery,
  BinRow,
  BulkBinInput,
  LocationStructure,
  Rack,
  RackInput,
  Zone,
  ZoneInput,
} from '@/types/workspace'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Zones, racks and bin locations (Set 03, screen 5).
 * Location codes follow  ZONE-RACK-BIN  (e.g. "A-R02-B08") and are printed as barcodes,
 * so a code never changes once created.
 */

const pad = (value: number) => String(value).padStart(2, '0')
export const rackCode = (rackNumber: number) => `R${pad(rackNumber)}`
export const binCode = (zoneCode: string, rackCodeValue: string, binNumber: number) => `${zoneCode}-${rackCodeValue}-B${pad(binNumber)}`

function findWarehouse(workspace: WorkspaceData, warehouseId: string) {
  const facility = findVisibleFacility(workspace, warehouseId)
  if (facility.kind !== 'warehouse') throw new ApiError('Storage locations are set up for warehouses only.', 400, 'NOT_A_WAREHOUSE')
  return facility
}

function findZone(workspace: WorkspaceData, zoneId: string): Zone {
  const zone = workspace.zones.find((item) => item.id === zoneId)
  if (!zone) throw new ApiError('Zone not found.', 404, 'NOT_FOUND')
  findWarehouse(workspace, zone.warehouseId) // the user must be allowed to see its warehouse
  return zone
}

function findRack(workspace: WorkspaceData, rackId: string): Rack {
  const rack = workspace.racks.find((item) => item.id === rackId)
  if (!rack) throw new ApiError('Rack not found.', 404, 'NOT_FOUND')
  findZone(workspace, rack.zoneId)
  return rack
}

function toBinRow(workspace: WorkspaceData, bin: Bin): BinRow {
  return {
    ...bin,
    zoneName: workspace.zones.find((zone) => zone.id === bin.zoneId)?.name ?? '',
    warehouseCode: workspace.facilities.find((facility) => facility.id === bin.warehouseId)?.code ?? '',
  }
}

/** Add a bin unless its code already exists. Returns true when it was added. */
function addBin(workspace: WorkspaceData, zone: Zone, rack: Rack, binNumber: number, type: Bin['type'], capacityUnits: number): boolean {
  const code = binCode(zone.code, rack.code, binNumber)
  if (workspace.bins.some((bin) => bin.warehouseId === zone.warehouseId && bin.code === code)) return false
  workspace.bins.push({
    id: `${rack.id}-b${pad(binNumber)}-${Date.now().toString(36)}`,
    warehouseId: zone.warehouseId,
    zoneId: zone.id,
    rackId: rack.id,
    code,
    type,
    capacityUnits,
    usedUnits: 0,
    isActive: true,
  })
  return true
}

function ensureRack(workspace: WorkspaceData, zone: Zone, code: string, levels: number): Rack {
  const existing = workspace.racks.find((rack) => rack.zoneId === zone.id && rack.code === code)
  if (existing) return existing
  const rack: Rack = {
    id: `${zone.id}-${code.toLowerCase()}-${Date.now().toString(36)}`,
    warehouseId: zone.warehouseId,
    zoneId: zone.id,
    code,
    levels,
  }
  workspace.racks.push(rack)
  return rack
}

export const locationService = {
  /** GET /company/warehouses/:id/locations */
  async getStructure(warehouseId: string): Promise<LocationStructure> {
    if (!USE_MOCK_API) return http.get(`/company/warehouses/${warehouseId}/locations`)

    await simulateNetworkDelay(300)
    requirePermission('warehouses', 'view')
    const { workspace } = requireWorkspace()
    findWarehouse(workspace, warehouseId)
    const zones = zoneUsage(workspace, warehouseId)
    const racks = workspace.racks
      .filter((rack) => rack.warehouseId === warehouseId)
      .map((rack) => ({
        ...rack,
        zoneCode: zones.find((zone) => zone.id === rack.zoneId)?.code ?? '',
        binCount: workspace.bins.filter((bin) => bin.rackId === rack.id).length,
      }))
      .sort((a, b) => `${a.zoneCode}${a.code}`.localeCompare(`${b.zoneCode}${b.code}`))
    return {
      zones,
      racks,
      totals: {
        zones: zones.length,
        racks: racks.length,
        bins: zones.reduce((sum, zone) => sum + zone.binCount, 0),
        capacityUnits: zones.reduce((sum, zone) => sum + zone.capacityUnits, 0),
        usedUnits: zones.reduce((sum, zone) => sum + zone.usedUnits, 0),
      },
    }
  },

  /** GET /company/warehouses/:id/bins?search=&zoneId=&type=&page=&pageSize= */
  async listBins(query: BinListQuery): Promise<PagedResult<BinRow>> {
    const { warehouseId, ...filters } = query
    if (!USE_MOCK_API) return http.get(`/company/warehouses/${warehouseId}/bins${toQueryString(filters)}`)

    await simulateNetworkDelay(300)
    requirePermission('warehouses', 'view')
    const { workspace } = requireWorkspace()
    findWarehouse(workspace, warehouseId)
    const rows = workspace.bins
      .filter((bin) => bin.warehouseId === warehouseId)
      .filter((bin) => matchesSearch(query.search, bin.code))
      .filter((bin) => !query.zoneId || bin.zoneId === query.zoneId)
      .filter((bin) => !query.type || bin.type === query.type)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((bin) => toBinRow(workspace, bin))
    return paginate(rows, query.page, query.pageSize)
  },

  /** POST /company/bins/lookup  { ids } – for printing labels. */
  async getBins(binIds: string[]): Promise<BinRow[]> {
    if (!USE_MOCK_API) return http.post('/company/bins/lookup', { ids: binIds })

    await simulateNetworkDelay(250)
    requirePermission('warehouses', 'view')
    const { workspace } = requireWorkspace()
    return workspace.bins
      .filter((bin) => binIds.includes(bin.id))
      .filter((bin) => {
        findWarehouse(workspace, bin.warehouseId)
        return true
      })
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((bin) => toBinRow(workspace, bin))
  },

  /** POST /company/warehouses/:id/zones */
  async createZone(warehouseId: string, input: ZoneInput): Promise<Zone> {
    if (!USE_MOCK_API) return http.post(`/company/warehouses/${warehouseId}/zones`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'create')
    const { workspace, save } = requireWorkspace()
    const warehouse = findWarehouse(workspace, warehouseId)
    const code = input.code.trim().toUpperCase()
    if (workspace.zones.some((zone) => zone.warehouseId === warehouseId && zone.code === code)) {
      throw new ApiError(`Zone ${code} already exists in this warehouse.`, 409, 'CODE_TAKEN')
    }
    const zone: Zone = {
      id: `${warehouseId}-z${code}-${Date.now().toString(36)}`,
      warehouseId,
      code,
      name: input.name.trim(),
      type: input.type,
      isActive: true,
    }
    workspace.zones.push(zone)
    logCompanyActivity(workspace, {
      kind: 'warehouse',
      message: `Zone ${code} (${zone.name}) added at ${warehouse.code}`,
      actor: currentActorName(),
      facilityId: warehouseId,
    })
    save()
    return zone
  },

  /** PUT /company/zones/:id (the code is printed on labels, so only name and type change) */
  async updateZone(zoneId: string, input: Omit<ZoneInput, 'code'>): Promise<Zone> {
    if (!USE_MOCK_API) return http.put(`/company/zones/${zoneId}`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'update')
    const { workspace, save } = requireWorkspace()
    const zone = findZone(workspace, zoneId)
    zone.name = input.name.trim()
    zone.type = input.type
    save()
    return zone
  },

  /** POST /company/zones/:id/racks */
  async createRack(input: RackInput): Promise<Rack> {
    if (!USE_MOCK_API) return http.post(`/company/zones/${input.zoneId}/racks`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'create')
    const { workspace, save } = requireWorkspace()
    const zone = findZone(workspace, input.zoneId)
    const code = input.code.trim().toUpperCase()
    if (workspace.racks.some((rack) => rack.zoneId === zone.id && rack.code === code)) {
      throw new ApiError(`Rack ${code} already exists in zone ${zone.code}.`, 409, 'CODE_TAKEN')
    }
    const rack = ensureRack(workspace, zone, code, input.levels)
    save()
    return rack
  },

  /** POST /company/racks/:id/bins */
  async createBin(input: BinInput): Promise<Bin> {
    if (!USE_MOCK_API) return http.post(`/company/racks/${input.rackId}/bins`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'create')
    const { workspace, save } = requireWorkspace()
    const rack = findRack(workspace, input.rackId)
    const zone = findZone(workspace, rack.zoneId)
    if (!addBin(workspace, zone, rack, input.binNumber, input.type, input.capacityUnits)) {
      throw new ApiError(`Location ${binCode(zone.code, rack.code, input.binNumber)} already exists.`, 409, 'CODE_TAKEN')
    }
    save()
    return workspace.bins[workspace.bins.length - 1]
  },

  /** PUT /company/bins/:id  (type and capacity; the code never changes) */
  async updateBin(binId: string, input: Pick<Bin, 'type' | 'capacityUnits'>): Promise<Bin> {
    if (!USE_MOCK_API) return http.put(`/company/bins/${binId}`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'update')
    const { workspace, save } = requireWorkspace()
    const bin = workspace.bins.find((item) => item.id === binId)
    if (!bin) throw new ApiError('Bin location not found.', 404, 'NOT_FOUND')
    findWarehouse(workspace, bin.warehouseId)
    if (input.capacityUnits < bin.usedUnits) {
      throw new ApiError(`Capacity can't be below the ${bin.usedUnits} units already stored here.`, 400, 'CAPACITY_TOO_LOW')
    }
    Object.assign(bin, input)
    save()
    return bin
  },

  /** POST /company/bins/:id/status  { isActive } */
  async setBinActive(binId: string, isActive: boolean): Promise<Bin> {
    if (!USE_MOCK_API) return http.post(`/company/bins/${binId}/status`, { isActive })

    await simulateNetworkDelay()
    requirePermission('warehouses', 'update')
    const { workspace, save } = requireWorkspace()
    const bin = workspace.bins.find((item) => item.id === binId)
    if (!bin) throw new ApiError('Bin location not found.', 404, 'NOT_FOUND')
    findWarehouse(workspace, bin.warehouseId)
    if (!isActive && bin.usedUnits > 0) {
      throw new ApiError(`${bin.code} still holds ${bin.usedUnits} units. Move the stock out before deactivating it.`, 400, 'BIN_NOT_EMPTY')
    }
    bin.isActive = isActive
    save()
    return bin
  },

  /** POST /company/zones/:id/bins/bulk – creates missing racks and bins; existing codes are skipped. */
  async bulkCreate(input: BulkBinInput): Promise<{ created: number; skipped: number }> {
    if (!USE_MOCK_API) return http.post(`/company/zones/${input.zoneId}/bins/bulk`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'create')
    const { workspace, save } = requireWorkspace()
    const zone = findZone(workspace, input.zoneId)
    let created = 0
    let skipped = 0
    for (let rackNumber = input.rackFrom; rackNumber <= input.rackTo; rackNumber++) {
      const rack = ensureRack(workspace, zone, rackCode(rackNumber), input.levels)
      for (let binNumber = 1; binNumber <= input.binsPerRack; binNumber++) {
        if (addBin(workspace, zone, rack, binNumber, input.type, input.capacityUnits)) created++
        else skipped++
      }
    }
    const warehouse = workspace.facilities.find((facility) => facility.id === zone.warehouseId)
    logCompanyActivity(workspace, {
      kind: 'warehouse',
      message: `${created} bin locations created in zone ${zone.code} at ${warehouse?.code ?? ''}`,
      actor: currentActorName(),
      facilityId: zone.warehouseId,
    })
    save()
    return { created, skipped }
  },
}
