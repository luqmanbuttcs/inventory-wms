import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, logActivity, saveStore } from '@/mocks/platformStore'
import type { PlanInput, SubscriptionPlan } from '@/types/billing'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Subscription plans (Set 02, screen 6).
 * Plans are never deleted: a deactivated plan stays on existing subscriptions
 * but can't be picked for new companies.
 */

export interface PlanWithUsage extends SubscriptionPlan {
  /** Companies currently on this plan. */
  companyCount: number
}

function assertUniqueName(name: string, ignoreId?: string): void {
  const taken = getPlatformStore().plans.some(
    (plan) => plan.id !== ignoreId && plan.name.toLowerCase() === name.trim().toLowerCase(),
  )
  if (taken) throw new ApiError('A plan with this name already exists.', 409, 'NAME_TAKEN')
}

export const planService = {
  /** GET /platform/plans */
  async list(): Promise<PlanWithUsage[]> {
    if (!USE_MOCK_API) return http.get('/platform/plans')

    await simulateNetworkDelay(300)
    const store = getPlatformStore()
    return store.plans.map((plan) => ({
      ...plan,
      companyCount: store.companies.filter((company) => company.planId === plan.id).length,
    }))
  },

  /** POST /platform/plans */
  async create(input: PlanInput): Promise<SubscriptionPlan> {
    if (!USE_MOCK_API) return http.post('/platform/plans', input)

    await simulateNetworkDelay()
    requirePermission('plans', 'create')
    assertUniqueName(input.name)
    const store = getPlatformStore()
    const plan: SubscriptionPlan = { ...input, name: input.name.trim(), id: `plan-${Date.now()}`, isActive: true }
    store.plans.push(plan)
    logActivity(store, { companyId: null, message: `Plan "${plan.name}" was created`, actor: currentActorName(), kind: 'subscription' })
    saveStore()
    return plan
  },

  /** PUT /platform/plans/:id (new prices apply from each company's next renewal) */
  async update(planId: string, input: PlanInput): Promise<SubscriptionPlan> {
    if (!USE_MOCK_API) return http.put(`/platform/plans/${planId}`, input)

    await simulateNetworkDelay()
    requirePermission('plans', 'update')
    assertUniqueName(input.name, planId)
    const store = getPlatformStore()
    const plan = store.plans.find((item) => item.id === planId)
    if (!plan) throw new ApiError('Plan not found.', 404, 'NOT_FOUND')
    Object.assign(plan, input, { name: input.name.trim() })
    logActivity(store, { companyId: null, message: `Plan "${plan.name}" was updated`, actor: currentActorName(), kind: 'subscription' })
    saveStore()
    return plan
  },

  /** POST /platform/plans/:id/status  { isActive } */
  async setActive(planId: string, isActive: boolean): Promise<SubscriptionPlan> {
    if (!USE_MOCK_API) return http.post(`/platform/plans/${planId}/status`, { isActive })

    await simulateNetworkDelay()
    requirePermission('plans', 'manage')
    const store = getPlatformStore()
    const plan = store.plans.find((item) => item.id === planId)
    if (!plan) throw new ApiError('Plan not found.', 404, 'NOT_FOUND')
    plan.isActive = isActive
    logActivity(store, {
      companyId: null,
      message: `Plan "${plan.name}" was ${isActive ? 're-activated' : 'deactivated'}`,
      actor: currentActorName(),
      kind: 'subscription',
    })
    saveStore()
    return plan
  },
}
