import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { logCompanyActivity, requireWorkspace, type WorkspaceData } from '@/mocks/workspaceStore'
import { COMPANY_MODULES, COMPANY_PERMISSION_ACTIONS, type PermissionAction, type PermissionMatrix } from '@/types/permissions'
import type { CompanyRole, CompanyRoleInput, CompanyRoleWithCount, CompanyStaff } from '@/types/workspace'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Company roles & permissions (Set 03, screen 10).
 * The built-in Company Admin role can't be changed, so a company can never lock itself out.
 * Changes apply the next time each member signs in.
 */

function findRole(workspace: WorkspaceData, roleId: string): CompanyRole {
  const role = workspace.roles.find((item) => item.id === roleId)
  if (!role) throw new ApiError('Role not found.', 404, 'NOT_FOUND')
  return role
}

function assertEditable(role: CompanyRole): void {
  if (role.isSystem) throw new ApiError(`${role.name} is a built-in role and can't be changed.`, 400, 'SYSTEM_ROLE')
}

function assertUniqueName(workspace: WorkspaceData, name: string, ignoreId?: string): void {
  if (workspace.roles.some((role) => role.id !== ignoreId && role.name.toLowerCase() === name.trim().toLowerCase())) {
    throw new ApiError(`A role called "${name.trim()}" already exists.`, 409, 'NAME_TAKEN')
  }
}

/** Keep only real company modules and actions, and add "view" wherever any other action is allowed. */
function cleanMatrix(matrix: PermissionMatrix): PermissionMatrix {
  const validActions: PermissionAction[] = COMPANY_PERMISSION_ACTIONS.map((action) => action.key)
  const clean: PermissionMatrix = {}
  for (const module of COMPANY_MODULES) {
    const actions = (matrix[module.key] ?? []).filter((action) => validActions.includes(action))
    if (actions.length) clean[module.key] = [...new Set(['view' as const, ...actions])]
  }
  return clean
}

export const companyRoleService = {
  /** GET /company/roles */
  async list(): Promise<CompanyRoleWithCount[]> {
    if (!USE_MOCK_API) return http.get('/company/roles')

    await simulateNetworkDelay(300)
    requirePermission('staff', 'view')
    const { workspace } = requireWorkspace()
    return workspace.roles.map((role) => ({
      ...structuredClone(role),
      staffCount: workspace.staff.filter((member) => member.roleId === role.id && member.status !== 'deactivated').length,
    }))
  },

  /** GET /company/roles/:id/staff */
  async listStaff(roleId: string): Promise<CompanyStaff[]> {
    if (!USE_MOCK_API) return http.get(`/company/roles/${roleId}/staff`)

    await simulateNetworkDelay(250)
    requirePermission('staff', 'view')
    const { workspace } = requireWorkspace()
    return workspace.staff.filter((member) => member.roleId === roleId)
  },

  /** POST /company/roles */
  async create(input: CompanyRoleInput): Promise<CompanyRole> {
    if (!USE_MOCK_API) return http.post('/company/roles', input)

    await simulateNetworkDelay()
    requirePermission('staff', 'create')
    const { workspace, save } = requireWorkspace()
    assertUniqueName(workspace, input.name)
    const source = input.copyFromRoleId ? findRole(workspace, input.copyFromRoleId) : null
    const role: CompanyRole = {
      id: `role-${Date.now()}`,
      name: input.name.trim(),
      description: input.description.trim(),
      isSystem: false,
      warehouseScope: input.warehouseScope,
      // A new role starts with view-only access to products and stock unless copied from another role.
      permissions: source ? cleanMatrix(source.permissions) : { products: ['view'], inventory: ['view'] },
    }
    workspace.roles.push(role)
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `Role "${role.name}" was created`,
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return role
  },

  /** PUT /company/roles/:id */
  async update(roleId: string, input: Omit<CompanyRoleInput, 'copyFromRoleId'>): Promise<CompanyRole> {
    if (!USE_MOCK_API) return http.put(`/company/roles/${roleId}`, input)

    await simulateNetworkDelay()
    requirePermission('staff', 'update')
    const { workspace, save } = requireWorkspace()
    const role = findRole(workspace, roleId)
    assertEditable(role)
    assertUniqueName(workspace, input.name, roleId)
    Object.assign(role, { name: input.name.trim(), description: input.description.trim(), warehouseScope: input.warehouseScope })
    save()
    return role
  },

  /** PUT /company/roles/:id/permissions */
  async updatePermissions(roleId: string, permissions: PermissionMatrix): Promise<CompanyRole> {
    if (!USE_MOCK_API) return http.put(`/company/roles/${roleId}/permissions`, { permissions })

    await simulateNetworkDelay()
    requirePermission('staff', 'update')
    const { workspace, save } = requireWorkspace()
    const role = findRole(workspace, roleId)
    assertEditable(role)
    role.permissions = cleanMatrix(permissions)
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `Permissions for "${role.name}" were changed`,
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return role
  },

  /** DELETE /company/roles/:id (only when nobody has the role) */
  async remove(roleId: string): Promise<void> {
    if (!USE_MOCK_API) return http.delete(`/company/roles/${roleId}`)

    await simulateNetworkDelay()
    requirePermission('staff', 'delete')
    const { workspace, save } = requireWorkspace()
    const role = findRole(workspace, roleId)
    assertEditable(role)
    const members = workspace.staff.filter((member) => member.roleId === roleId).length
    if (members > 0)
      throw new ApiError(`${members} staff member(s) still have this role. Give them another role first.`, 400, 'ROLE_IN_USE')
    workspace.roles = workspace.roles.filter((item) => item.id !== roleId)
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `Role "${role.name}" was deleted`,
      actor: currentActorName(),
      facilityId: null,
    })
    save()
  },
}
