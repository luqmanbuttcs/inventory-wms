import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, logActivity, saveStore, type PlatformStore } from '@/mocks/platformStore'
import type { PermissionMatrix } from '@/types/permissions'
import type { PlatformRole, PlatformRoleInput, PlatformRoleWithCount, PlatformUser } from '@/types/platform'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Platform roles and their permission matrix (Set 02, screen 10).
 * Changes apply to users the next time they sign in.
 */

function findEditableRole(store: PlatformStore, roleId: string): PlatformRole {
  const role = store.roles.find((item) => item.id === roleId)
  if (!role) throw new ApiError('Role not found.', 404, 'NOT_FOUND')
  if (role.isSystem) throw new ApiError('Built-in roles cannot be changed.', 409, 'SYSTEM_ROLE')
  return role
}

function assertUniqueName(store: PlatformStore, name: string, ignoreId?: string): void {
  if (store.roles.some((role) => role.id !== ignoreId && role.name.toLowerCase() === name.trim().toLowerCase())) {
    throw new ApiError('A role with this name already exists.', 409, 'NAME_TAKEN')
  }
}

export const roleService = {
  /** GET /platform/roles (with the number of users in each) */
  async list(): Promise<PlatformRoleWithCount[]> {
    if (!USE_MOCK_API) return http.get('/platform/roles')

    await simulateNetworkDelay(300)
    const store = getPlatformStore()
    return store.roles.map((role) => ({
      ...role,
      userCount: store.users.filter((user) => user.roleId === role.id && user.status !== 'deactivated').length,
    }))
  },

  /** GET /platform/roles/:id/users */
  async listUsers(roleId: string): Promise<PlatformUser[]> {
    if (!USE_MOCK_API) return http.get(`/platform/roles/${roleId}/users`)

    await simulateNetworkDelay(250)
    requirePermission('roles', 'view')
    return getPlatformStore().users.filter((user) => user.roleId === roleId)
  },

  /** POST /platform/roles */
  async create(input: PlatformRoleInput): Promise<PlatformRole> {
    if (!USE_MOCK_API) return http.post('/platform/roles', input)

    await simulateNetworkDelay()
    requirePermission('roles', 'create')
    const store = getPlatformStore()
    assertUniqueName(store, input.name)
    const source = store.roles.find((role) => role.id === input.copyFromRoleId)
    const role: PlatformRole = {
      id: `role-${Date.now()}`,
      name: input.name.trim(),
      description: input.description.trim(),
      isSystem: false,
      permissions: source ? structuredClone(source.permissions) : { companies: ['view'] },
    }
    store.roles.push(role)
    logActivity(store, { companyId: null, message: `Role "${role.name}" was created`, actor: currentActorName(), kind: 'security' })
    saveStore()
    return role
  },

  /** PUT /platform/roles/:id  { name, description } */
  async update(roleId: string, input: Omit<PlatformRoleInput, 'copyFromRoleId'>): Promise<PlatformRole> {
    if (!USE_MOCK_API) return http.put(`/platform/roles/${roleId}`, input)

    await simulateNetworkDelay()
    requirePermission('roles', 'update')
    const store = getPlatformStore()
    const role = findEditableRole(store, roleId)
    assertUniqueName(store, input.name, roleId)
    role.name = input.name.trim()
    role.description = input.description.trim()
    saveStore()
    return role
  },

  /** PUT /platform/roles/:id/permissions */
  async updatePermissions(roleId: string, permissions: PermissionMatrix): Promise<PlatformRole> {
    if (!USE_MOCK_API) return http.put(`/platform/roles/${roleId}/permissions`, permissions)

    await simulateNetworkDelay()
    requirePermission('roles', 'update')
    const store = getPlatformStore()
    const role = findEditableRole(store, roleId)
    role.permissions = permissions
    logActivity(store, {
      companyId: null,
      message: `Permissions for "${role.name}" were changed`,
      actor: currentActorName(),
      kind: 'security',
    })
    saveStore()
    return role
  },
}
