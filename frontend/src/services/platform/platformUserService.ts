import { USE_MOCK_API } from '@/config/app'
import {
  currentActorName,
  currentUserId,
  matchesSearch,
  paginate,
  requirePermission,
  simulateNetworkDelay,
} from '@/mocks/mockServer'
import { getPlatformStore, logActivity, saveStore, type PlatformStore } from '@/mocks/platformStore'
import type { PagedResult } from '@/types/api'
import type { PlatformUser, PlatformUserInput, PlatformUserListQuery, PlatformUserRow } from '@/types/platform'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * StockPulse's own staff accounts (Set 02, screen 9).
 * New users are "invited": they set their password from the invitation email.
 */

function toRow(store: PlatformStore, user: PlatformUser): PlatformUserRow {
  return { ...user, roleName: store.roles.find((role) => role.id === user.roleId)?.name ?? 'No role' }
}

function findUser(store: PlatformStore, userId: string): PlatformUser {
  const user = store.users.find((item) => item.id === userId)
  if (!user) throw new ApiError('User not found.', 404, 'NOT_FOUND')
  return user
}

function validate(store: PlatformStore, input: PlatformUserInput, ignoreId?: string): void {
  const emailTaken = store.users.some(
    (user) => user.id !== ignoreId && user.email.toLowerCase() === input.email.trim().toLowerCase(),
  )
  if (emailTaken) throw new ApiError('A platform user with this email already exists.', 409, 'EMAIL_TAKEN')
  if (!store.roles.some((role) => role.id === input.roleId)) throw new ApiError('Please choose a valid role.', 400)
}

const SUPER_ADMIN_ROLE_ID = 'role-super-admin'

export const platformUserService = {
  /** GET /platform/users?search=&roleId=&status=&page=&pageSize= */
  async list(query: PlatformUserListQuery): Promise<PagedResult<PlatformUserRow>> {
    if (!USE_MOCK_API) return http.get(`/platform/users${toQueryString(query)}`)

    await simulateNetworkDelay(300)
    requirePermission('platform_users', 'view')
    const store = getPlatformStore()
    const rows = store.users
      .filter((user) => matchesSearch(query.search, user.fullName, user.email))
      .filter((user) => !query.roleId || user.roleId === query.roleId)
      .filter((user) => !query.status || user.status === query.status)
      .map((user) => toRow(store, user))
    return paginate(rows, query.page, query.pageSize)
  },

  /** POST /platform/users (sends an invitation email) */
  async create(input: PlatformUserInput): Promise<PlatformUser> {
    if (!USE_MOCK_API) return http.post('/platform/users', input)

    await simulateNetworkDelay()
    requirePermission('platform_users', 'create')
    const store = getPlatformStore()
    validate(store, input)
    const user: PlatformUser = {
      ...input,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      id: `usr-sa-${Date.now()}`,
      status: 'invited',
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    }
    store.users.push(user)
    logActivity(store, { companyId: null, message: `${user.fullName} was invited as a platform user`, actor: currentActorName(), kind: 'user' })
    saveStore()
    return user
  },

  /** PUT /platform/users/:id */
  async update(userId: string, input: PlatformUserInput): Promise<PlatformUser> {
    if (!USE_MOCK_API) return http.put(`/platform/users/${userId}`, input)

    await simulateNetworkDelay()
    requirePermission('platform_users', 'update')
    const store = getPlatformStore()
    const user = findUser(store, userId)
    validate(store, input, userId)
    if (userId === currentUserId() && input.roleId !== user.roleId) {
      throw new ApiError('You cannot change your own role. Ask another Super Admin.', 409, 'SELF_ROLE_CHANGE')
    }
    Object.assign(user, input, { fullName: input.fullName.trim(), email: input.email.trim().toLowerCase() })
    logActivity(store, { companyId: null, message: `${user.fullName}'s account was updated`, actor: currentActorName(), kind: 'user' })
    saveStore()
    return user
  },

  /** POST /platform/users/:id/status  { active } */
  async setActive(userId: string, active: boolean): Promise<PlatformUser> {
    if (!USE_MOCK_API) return http.post(`/platform/users/${userId}/status`, { active })

    await simulateNetworkDelay()
    requirePermission('platform_users', 'manage')
    const store = getPlatformStore()
    const user = findUser(store, userId)

    if (!active) {
      if (userId === currentUserId()) throw new ApiError('You cannot deactivate your own account.', 409, 'SELF_DEACTIVATE')
      const otherActiveSuperAdmins = store.users.filter(
        (item) => item.id !== userId && item.roleId === SUPER_ADMIN_ROLE_ID && item.status === 'active',
      )
      if (user.roleId === SUPER_ADMIN_ROLE_ID && otherActiveSuperAdmins.length === 0) {
        throw new ApiError('At least one active Super Admin is required.', 409, 'LAST_SUPER_ADMIN')
      }
    }

    // A re-activated user who never accepted their invite stays "invited".
    user.status = active ? (user.lastLoginAt ? 'active' : 'invited') : 'deactivated'
    logActivity(store, {
      companyId: null,
      message: `${user.fullName}'s account was ${active ? 're-activated' : 'deactivated'}`,
      actor: currentActorName(),
      kind: 'security',
    })
    saveStore()
    return user
  },
}
