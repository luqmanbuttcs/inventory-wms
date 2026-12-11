import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import {
  currentEnvironment,
  getPlatformStore,
  logActivity,
  nextCompanyCode,
  saveStore,
  type PlatformStore,
} from '@/mocks/platformStore'
import { applyCompanyWarehouses, getWorkspace, saveWorkspace } from '@/mocks/workspaceStore'
import type { ListQuery, PagedResult } from '@/types/api'
import type { ActivityEvent } from '@/types/platform'
import type {
  Company,
  CompanyDetails,
  CompanyInput,
  CompanyListQuery,
  CompanyRow,
  CompanyStatus,
  CompanyUser,
} from '@/types/company'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Super Admin view of tenant companies (Set 02, screens 2-4).
 * Platform-level only: it never returns a company's stock, orders or products.
 *
 * Real API endpoints are listed next to each function.
 */

function toRow(store: PlatformStore, company: Company): CompanyRow {
  const plan = store.plans.find((item) => item.id === company.planId)
  return { ...company, planName: plan?.name ?? 'No plan' }
}

function findCompany(store: PlatformStore, companyId: string): Company {
  const company = store.companies.find((item) => item.id === companyId)
  if (!company) throw new ApiError('Company not found.', 404, 'NOT_FOUND')
  return company
}

/** Server-side checks shared by create and update. */
function validateUnique(store: PlatformStore, input: CompanyInput, ignoreId?: string): void {
  const others = store.companies.filter((company) => company.id !== ignoreId)
  if (others.some((company) => company.slug === input.slug)) {
    throw new ApiError(`The workspace name "${input.slug}" is already taken.`, 409, 'SLUG_TAKEN')
  }
  if (others.some((company) => company.name.toLowerCase() === input.name.trim().toLowerCase())) {
    throw new ApiError('Another company already uses this name.', 409, 'NAME_TAKEN')
  }
}

export const companyService = {
  /** GET /platform/companies?search=&status=&planId=&page=&pageSize= */
  async list(query: CompanyListQuery): Promise<PagedResult<CompanyRow>> {
    if (!USE_MOCK_API) return http.get(`/platform/companies${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('companies', 'view')
    const store = getPlatformStore()
    const matches = store.companies
      .filter((company) => matchesSearch(query.search, company.name, company.code, company.city, company.slug))
      .filter((company) => !query.status || company.status === query.status)
      .filter((company) => !query.planId || company.planId === query.planId)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
      .map((company) => toRow(store, company))
    return paginate(matches, query.page, query.pageSize)
  },

  /** GET /platform/companies/:id */
  async get(companyId: string): Promise<CompanyDetails> {
    if (!USE_MOCK_API) return http.get(`/platform/companies/${companyId}`)

    await simulateNetworkDelay(350)
    requirePermission('companies', 'view')
    const store = getPlatformStore()
    const company = findCompany(store, companyId)
    return {
      company,
      plan: store.plans.find((plan) => plan.id === company.planId) ?? null,
      subscription: store.subscriptions.find((subscription) => subscription.companyId === companyId) ?? null,
      activeUserCount: getWorkspace(companyId).staff.filter((member) => member.status === 'active').length,
    }
  },

  /** POST /platform/companies */
  async create(input: CompanyInput): Promise<Company> {
    if (!USE_MOCK_API) return http.post('/platform/companies', input)

    await simulateNetworkDelay()
    requirePermission('companies', 'create')
    const store = getPlatformStore()
    validateUnique(store, input)

    const plan = store.plans.find((item) => item.id === input.planId)
    if (!plan?.isActive) throw new ApiError('Please choose an active plan.', 400, 'INVALID_PLAN')

    const { billingCycle, ...companyFields } = input
    const company: Company = {
      ...companyFields,
      id: `cmp-${Date.now()}`,
      code: nextCompanyCode(store),
      name: input.name.trim(),
      status: 'active',
      environment: currentEnvironment(),
      registeredAt: new Date().toISOString(),
      applicationReference: '',
    }
    store.companies.unshift(company)

    // Paid plans start with the plan's free trial.
    const now = new Date()
    const isPaid = plan.monthlyPrice > 0
    const trialEnd = new Date(now)
    trialEnd.setDate(trialEnd.getDate() + (isPaid ? plan.trialDays : 30))
    store.subscriptions.push({
      id: `sub-${company.id}`,
      companyId: company.id,
      planId: plan.id,
      billingCycle,
      amount: billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice,
      startDate: now.toISOString(),
      renewalDate: trialEnd.toISOString(),
      status: isPaid ? 'trial' : 'active',
      autoRenew: true,
    })
    // The owner becomes the first staff member when the workspace is created (see workspaceSeed.ts).
    logActivity(store, {
      companyId: company.id,
      message: `${company.name} was created on the ${plan.name} plan`,
      actor: currentActorName(),
      kind: 'company',
    })
    saveStore()
    return company
  },

  /** PUT /platform/companies/:id */
  async update(companyId: string, input: CompanyInput): Promise<Company> {
    if (!USE_MOCK_API) return http.put(`/platform/companies/${companyId}`, input)

    await simulateNetworkDelay()
    requirePermission('companies', 'update')
    const store = getPlatformStore()
    const company = findCompany(store, companyId)
    validateUnique(store, input, companyId)

    const { billingCycle, ...companyFields } = input
    const planChanged = company.planId !== input.planId
    Object.assign(company, companyFields, { name: input.name.trim() })
    // Keep the company's own warehouse list in step with the Super Admin's edit.
    applyCompanyWarehouses(company, getWorkspace(companyId))
    saveWorkspace(companyId)

    // Changing the plan or cycle updates the subscription's price from the next renewal.
    const subscription = store.subscriptions.find((item) => item.companyId === companyId)
    const plan = store.plans.find((item) => item.id === input.planId)
    if (subscription && plan) {
      subscription.planId = plan.id
      subscription.billingCycle = billingCycle
      subscription.amount = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice
    }

    logActivity(store, {
      companyId,
      message: planChanged ? `${company.name} moved to the ${plan?.name} plan` : `${company.name} profile was updated`,
      actor: currentActorName(),
      kind: planChanged ? 'subscription' : 'company',
    })
    saveStore()
    return company
  },

  /**
   * Approve, suspend or re-activate a company.
   * POST /platform/companies/:id/status  { status }
   */
  async setStatus(companyId: string, status: Exclude<CompanyStatus, 'pending'>): Promise<Company> {
    if (!USE_MOCK_API) return http.post(`/platform/companies/${companyId}/status`, { status })

    await simulateNetworkDelay()
    const store = getPlatformStore()
    const company = findCompany(store, companyId)
    // Approving a new registration is a different permission from suspending a live company.
    requirePermission('companies', company.status === 'pending' ? 'approve' : 'manage')

    const verb = company.status === 'pending' ? 'approved' : status === 'active' ? 're-activated' : 'suspended'
    // A suspended company's staff can't sign in (checked at login), so their accounts don't need changing.
    company.status = status
    logActivity(store, { companyId, message: `${company.name} was ${verb}`, actor: currentActorName(), kind: 'company' })
    saveStore()
    return company
  },

  /** GET /platform/companies/:id/users (this company's staff only) */
  async listUsers(companyId: string, query: ListQuery): Promise<PagedResult<CompanyUser>> {
    if (!USE_MOCK_API) return http.get(`/platform/companies/${companyId}/users${toQueryString(query)}`)

    await simulateNetworkDelay(300)
    requirePermission('companies', 'view')
    // Read from the company's own workspace: staff are stored once, there.
    findCompany(getPlatformStore(), companyId)
    const workspace = getWorkspace(companyId)
    const users = workspace.staff
      .map((member): CompanyUser => {
        const roleName = workspace.roles.find((role) => role.id === member.roleId)?.name ?? 'No role'
        return {
          id: member.id,
          companyId,
          fullName: member.fullName,
          email: member.email,
          roleLabel: member.isOwner ? `${roleName} (Owner)` : roleName,
          status: member.status,
          lastLoginAt: member.lastLoginAt,
        }
      })
      .filter((user) => matchesSearch(query.search, user.fullName, user.email, user.roleLabel))
    return paginate(users, query.page, query.pageSize)
  },

  /** GET /platform/companies/:id/activity */
  async listActivity(companyId: string): Promise<ActivityEvent[]> {
    if (!USE_MOCK_API) return http.get(`/platform/companies/${companyId}/activity`)

    await simulateNetworkDelay(300)
    requirePermission('companies', 'view')
    return getPlatformStore().activity.filter((event) => event.companyId === companyId)
  },

  /** GET /platform/companies/slug-available?slug=&ignoreId= */
  async isSlugAvailable(slug: string, ignoreId?: string): Promise<boolean> {
    if (!USE_MOCK_API) return http.get(`/platform/companies/slug-available${toQueryString({ slug, ignoreId })}`)

    await simulateNetworkDelay(200)
    return !getPlatformStore().companies.some((company) => company.slug === slug && company.id !== ignoreId)
  },
}
