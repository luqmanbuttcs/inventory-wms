import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { emptySnapshot } from '@/mocks/data/workspaceSeed'
import { canSeeAllFacilities, findVisibleFacility, toFacilityRow, visibleFacilities, zoneUsage } from '@/mocks/workspaceQueries'
import { logCompanyActivity, requireWorkspace, syncCompanySummary, type WorkspaceData } from '@/mocks/workspaceStore'
import type { PagedResult } from '@/types/api'
import type { Facility, FacilityDetails, FacilityInput, FacilityListQuery, FacilityRow, FacilityStatus } from '@/types/workspace'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Branches & warehouses (Set 03, screens 3 and 4).
 * Facilities are never deleted, only deactivated: their stock and document history must stay.
 */

function validate(workspace: WorkspaceData, input: FacilityInput, ignoreId?: string): void {
  const code = input.code.trim().toUpperCase()
  if (workspace.facilities.some((facility) => facility.id !== ignoreId && facility.code === code)) {
    throw new ApiError(`The code "${code}" is already used by another facility.`, 409, 'CODE_TAKEN')
  }
  if (input.managerId) {
    const manager = workspace.staff.find((member) => member.id === input.managerId)
    if (!manager || manager.status === 'deactivated')
      throw new ApiError('Choose an active staff member as manager.', 400, 'INVALID_MANAGER')
  }
  if (input.kind === 'branch') {
    const supplier = workspace.facilities.find((facility) => facility.id === input.supplyWarehouseId)
    if (!supplier || supplier.kind !== 'warehouse' || supplier.status !== 'active') {
      throw new ApiError('Choose an active warehouse that supplies this branch.', 400, 'INVALID_SUPPLY_WAREHOUSE')
    }
  }
}

/** Only one primary warehouse: making a new one primary turns the old one into a regional warehouse. */
function keepSinglePrimary(workspace: WorkspaceData, primaryId: string): void {
  for (const facility of workspace.facilities) {
    if (facility.id !== primaryId && facility.type === 'primary_warehouse') facility.type = 'regional_warehouse'
  }
}

function applyInput(facility: Facility, input: FacilityInput): void {
  Object.assign(facility, {
    ...input,
    code: input.code.trim().toUpperCase(),
    name: input.name.trim(),
    supplyWarehouseId: input.kind === 'branch' ? input.supplyWarehouseId : null,
  })
}

export const facilityService = {
  /** GET /company/facilities?search=&kind=&type=&status=&page=&pageSize= */
  async list(query: FacilityListQuery): Promise<PagedResult<FacilityRow>> {
    if (!USE_MOCK_API) return http.get(`/company/facilities${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('warehouses', 'view')
    const { workspace } = requireWorkspace()
    const rows = visibleFacilities(workspace)
      .map((facility) => toFacilityRow(workspace, facility))
      .filter((row) => matchesSearch(query.search, row.name, row.code, row.city, row.managerName ?? ''))
      .filter((row) => !query.kind || row.kind === query.kind)
      .filter((row) => !query.type || row.type === query.type)
      .filter((row) => !query.status || row.status === query.status)
      // Warehouses first (primary on top), then branches, each by code.
      .sort(
        (a, b) =>
          a.kind.localeCompare(b.kind) * -1 ||
          Number(b.type === 'primary_warehouse') - Number(a.type === 'primary_warehouse') ||
          a.code.localeCompare(b.code),
      )
    return paginate(rows, query.page, query.pageSize)
  },

  /** GET /company/facilities/:id */
  async get(facilityId: string): Promise<FacilityDetails> {
    if (!USE_MOCK_API) return http.get(`/company/facilities/${facilityId}`)

    await simulateNetworkDelay(350)
    requirePermission('warehouses', 'view')
    const { workspace } = requireWorkspace()
    const facility = findVisibleFacility(workspace, facilityId)
    const roleName = (roleId: string) => workspace.roles.find((role) => role.id === roleId)?.name ?? 'No role'

    return {
      facility: toFacilityRow(workspace, facility),
      supplyWarehouseName: workspace.facilities.find((item) => item.id === facility.supplyWarehouseId)?.name ?? null,
      suppliedBranches: workspace.facilities
        .filter((item) => item.supplyWarehouseId === facility.id)
        .map(({ id, code, name }) => ({ id, code, name })),
      zones: zoneUsage(workspace, facility.id),
      stockByCategory: workspace.categories
        .map((category) => ({
          categoryId: category.id,
          categoryName: category.name,
          value: facility.snapshot.stockByCategory[category.id] ?? 0,
        }))
        .filter((row) => row.value > 0)
        .sort((a, b) => b.value - a.value),
      staff: workspace.staff
        .filter((member) => member.facilityIds.includes(facility.id) || member.id === facility.managerId)
        .map((member) => ({
          id: member.id,
          fullName: member.fullName,
          email: member.email,
          roleName: roleName(member.roleId),
          status: member.status,
          isManager: member.id === facility.managerId,
        }))
        .sort((a, b) => Number(b.isManager) - Number(a.isManager) || a.fullName.localeCompare(b.fullName)),
      activity: workspace.activity.filter((event) => event.facilityId === facility.id),
    }
  },

  /** POST /company/facilities */
  async create(input: FacilityInput): Promise<Facility> {
    if (!USE_MOCK_API) return http.post('/company/facilities', input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'create')
    const { company, workspace, save } = requireWorkspace()
    // A user limited to assigned facilities couldn't even see a new one, so only company-wide users add them.
    if (!canSeeAllFacilities(workspace)) {
      throw new ApiError('Only staff with access to every warehouse and branch can add new ones.', 403, 'FORBIDDEN')
    }
    validate(workspace, input)

    const facility: Facility = {
      id: `${company.id}-fac-${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      snapshot: emptySnapshot(),
      ...input,
    }
    applyInput(facility, input)
    workspace.facilities.push(facility)
    if (facility.type === 'primary_warehouse') keepSinglePrimary(workspace, facility.id)

    logCompanyActivity(workspace, {
      kind: 'warehouse',
      message: `${facility.kind === 'warehouse' ? 'Warehouse' : 'Branch'} ${facility.code} • ${facility.name} was added`,
      actor: currentActorName(),
      facilityId: facility.id,
    })
    syncCompanySummary(company, workspace)
    save()
    return facility
  },

  /** PUT /company/facilities/:id (the kind – warehouse or branch – can't change) */
  async update(facilityId: string, input: FacilityInput): Promise<Facility> {
    if (!USE_MOCK_API) return http.put(`/company/facilities/${facilityId}`, input)

    await simulateNetworkDelay()
    requirePermission('warehouses', 'update')
    const { company, workspace, save } = requireWorkspace()
    const facility = findVisibleFacility(workspace, facilityId)
    if (input.kind !== facility.kind)
      throw new ApiError("A warehouse can't be turned into a branch (or the other way round).", 400, 'KIND_LOCKED')
    if (facility.type === 'primary_warehouse' && input.type !== 'primary_warehouse') {
      throw new ApiError('Make another warehouse primary first; the company always needs one.', 400, 'PRIMARY_REQUIRED')
    }
    validate(workspace, input, facilityId)

    applyInput(facility, input)
    if (facility.type === 'primary_warehouse') keepSinglePrimary(workspace, facility.id)
    logCompanyActivity(workspace, {
      kind: 'warehouse',
      message: `${facility.code} • ${facility.name} details were updated`,
      actor: currentActorName(),
      facilityId,
    })
    syncCompanySummary(company, workspace)
    save()
    return facility
  },

  /** POST /company/facilities/:id/status  { status } */
  async setStatus(facilityId: string, status: FacilityStatus): Promise<Facility> {
    if (!USE_MOCK_API) return http.post(`/company/facilities/${facilityId}/status`, { status })

    await simulateNetworkDelay()
    requirePermission('warehouses', 'update')
    const { company, workspace, save } = requireWorkspace()
    const facility = findVisibleFacility(workspace, facilityId)

    if (status === 'inactive') {
      if (facility.type === 'primary_warehouse') {
        throw new ApiError("The primary warehouse can't be deactivated. Make another warehouse primary first.", 400, 'PRIMARY_REQUIRED')
      }
      const supplied = workspace.facilities.filter((item) => item.supplyWarehouseId === facility.id && item.status === 'active')
      if (supplied.length > 0) {
        throw new ApiError(
          `${supplied.length} active branch(es) get stock from this warehouse. Move them to another warehouse first.`,
          400,
          'HAS_BRANCHES',
        )
      }
    } else if (facility.kind === 'branch') {
      const supplier = workspace.facilities.find((item) => item.id === facility.supplyWarehouseId)
      if (supplier?.status !== 'active')
        throw new ApiError(
          'Its supplying warehouse is inactive. Edit the branch to choose an active warehouse first.',
          400,
          'INVALID_SUPPLY_WAREHOUSE',
        )
    }

    facility.status = status
    logCompanyActivity(workspace, {
      kind: 'warehouse',
      message: `${facility.code} • ${facility.name} was ${status === 'active' ? 're-activated' : 'deactivated'}`,
      actor: currentActorName(),
      facilityId,
    })
    syncCompanySummary(company, workspace)
    save()
    return facility
  },
}
