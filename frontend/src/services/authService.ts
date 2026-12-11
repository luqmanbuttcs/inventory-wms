import { USE_MOCK_API } from '@/config/app'
import { mockUsers, type MockUser } from '@/mocks/data/users'
import { createId, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, saveStore } from '@/mocks/platformStore'
import { getWorkspace, saveWorkspace } from '@/mocks/workspaceStore'
import type {
  AuthSession,
  AuthUser,
  CompanyLoginRequest,
  CompanyWorkspaceSummary,
  ResetPasswordRequest,
  SuperAdminLoginRequest,
} from '@/types/auth'
import type { Company } from '@/types/company'
import type { EnvironmentId } from '@/types/environment'
import { ApiError } from './api/apiError'
import { http } from './api/httpClient'

/**
 * Authentication service.
 *
 * Screens call these functions and don't care whether the answer comes from
 * mock data or the real backend. To switch to the backend, set
 * VITE_USE_MOCK_API=false; each function already has the real API call.
 */

const SESSION_HOURS_DEFAULT = 8
const SESSION_HOURS_REMEMBERED = 12

/** Remove the password before handing a mock user to the UI. */
function toAuthUser(user: MockUser): AuthUser {
  const { id, fullName, email, role, companyId, companyName } = user
  return { id, fullName, email, role, companyId, companyName }
}

function createMockSession(user: MockUser, environment: EnvironmentId, hours: number): AuthSession {
  return {
    user: toAuthUser(user),
    token: createId('mock_token'),
    environment,
    expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000).toISOString(),
  }
}

/** Only the public details of a company, for the login screen. */
function toWorkspaceSummary(company: Company): CompanyWorkspaceSummary {
  const initials = company.name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
  const statusMap = { active: 'operational', suspended: 'suspended', pending: 'pending' } as const
  return {
    id: company.id,
    slug: company.slug,
    name: company.name,
    initials,
    activeWarehouses: company.warehouses.filter((warehouse) => warehouse.isActive).length,
    status: statusMap[company.status],
  }
}

/** Accepts "al-noor-distributors", "al-noor-distributors.stockpulse.pk" or a company id. */
function normaliseCompanyIdentifier(value: string): string {
  return value.trim().toLowerCase().replace(/\.stockpulse\.pk$/, '')
}

export const authService = {
  async loginSuperAdmin(request: SuperAdminLoginRequest, environment: EnvironmentId): Promise<AuthSession> {
    if (!USE_MOCK_API) {
      return http.post<AuthSession>('/auth/super-admin/login', request)
    }

    await simulateNetworkDelay()
    const user = mockUsers.find(
      (candidate) =>
        candidate.role === 'super_admin' &&
        candidate.email.toLowerCase() === request.email.trim().toLowerCase() &&
        candidate.password === request.password &&
        candidate.environments.includes(environment),
    )

    // Same message for "no such user" and "wrong password", so we don't reveal which accounts exist.
    if (!user) throw new ApiError('Invalid email or password.', 401, 'INVALID_CREDENTIALS')

    // The staff profile decides whether the account is active and what it may do.
    const store = getPlatformStore(environment)
    const profile = store.users.find((candidate) => candidate.id === user.id)
    if (!profile || profile.status !== 'active') {
      throw new ApiError('This account has been deactivated. Contact a Super Admin.', 403, 'ACCOUNT_DEACTIVATED')
    }
    const role = store.roles.find((candidate) => candidate.id === profile.roleId)
    profile.lastLoginAt = new Date().toISOString()
    saveStore(environment)

    const hours = request.rememberMe ? SESSION_HOURS_REMEMBERED : SESSION_HOURS_DEFAULT
    const session = createMockSession(user, environment, hours)
    session.user = {
      ...session.user,
      fullName: profile.fullName,
      platformRoleName: role?.name ?? 'No role',
      permissions: role?.permissions ?? {},
    }
    return session
  },

  async loginCompanyUser(request: CompanyLoginRequest, environment: EnvironmentId): Promise<AuthSession> {
    if (!USE_MOCK_API) {
      return http.post<AuthSession>('/auth/company/login', request)
    }

    await simulateNetworkDelay()
    const identifier = normaliseCompanyIdentifier(request.companyIdentifier)
    const company = getPlatformStore(environment).companies.find(
      (candidate) => candidate.slug === identifier || candidate.id === identifier,
    )
    const user = mockUsers.find(
      (candidate) =>
        candidate.role !== 'super_admin' &&
        candidate.companyId === company?.id &&
        candidate.email.toLowerCase() === request.email.trim().toLowerCase() &&
        candidate.password === request.password,
    )

    if (!company || !user) {
      throw new ApiError('Invalid company, email or password.', 401, 'INVALID_CREDENTIALS')
    }
    if (company.status === 'suspended') {
      throw new ApiError('This company workspace is suspended. Contact StockPulse support.', 403, 'TENANT_SUSPENDED')
    }
    if (company.status === 'pending') {
      throw new ApiError('This company is still awaiting verification by StockPulse.', 403, 'TENANT_PENDING')
    }

    // The staff record in the company's workspace decides status, role and permissions.
    const workspace = getWorkspace(company.id, environment)
    const member = workspace.staff.find((candidate) => candidate.email.toLowerCase() === user.email.toLowerCase())
    if (!member || member.status !== 'active') {
      throw new ApiError('This account has been deactivated. Contact your Company Admin.', 403, 'ACCOUNT_DEACTIVATED')
    }
    const role = workspace.roles.find((candidate) => candidate.id === member.roleId)
    member.lastLoginAt = new Date().toISOString()
    saveWorkspace(company.id, environment)

    const session = createMockSession(user, environment, SESSION_HOURS_DEFAULT)
    session.user = {
      ...session.user,
      id: member.id,
      fullName: member.fullName,
      companyName: company.name,
      companyRoleName: role?.name ?? 'No role',
      permissions: role?.permissions ?? {},
    }
    return session
  },

  /** Returns public workspace details for the login screen, or null if not found. */
  async findCompanyWorkspace(identifier: string, environment: EnvironmentId): Promise<CompanyWorkspaceSummary | null> {
    if (!USE_MOCK_API) {
      return http.get<CompanyWorkspaceSummary | null>(`/companies/lookup/${encodeURIComponent(identifier)}`)
    }

    await simulateNetworkDelay(300)
    const slug = normaliseCompanyIdentifier(identifier)
    const company = getPlatformStore(environment).companies.find((candidate) => candidate.slug === slug)
    return company ? toWorkspaceSummary(company) : null
  },

  /**
   * Always resolves successfully, whether or not the email exists,
   * so the screen never reveals which accounts are registered.
   */
  async requestPasswordReset(email: string): Promise<void> {
    if (!USE_MOCK_API) {
      await http.post('/auth/forgot-password', { email })
      return
    }
    await simulateNetworkDelay()
  },

  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    if (!USE_MOCK_API) {
      await http.post('/auth/reset-password', request)
      return
    }

    await simulateNetworkDelay()
    if (!request.token) {
      throw new ApiError('This reset link is invalid or has expired. Please request a new one.', 400, 'INVALID_TOKEN')
    }
  },

  async logout(): Promise<void> {
    if (!USE_MOCK_API) {
      await http.post('/auth/logout')
      return
    }
    await simulateNetworkDelay(200)
  },
}

/** Token used by the "open reset link" shortcut in mock mode (no real email is sent). */
export const MOCK_RESET_TOKEN = 'demo-reset-token'
