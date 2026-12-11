import { getStoredEnvironment } from '@/utils/environmentStorage'
import type { Invoice, Subscription, SubscriptionPlan, Transaction } from '@/types/billing'
import type { Company, CompanyUser } from '@/types/company'
import type { EnvironmentId } from '@/types/environment'
import type { ActivityEvent, PlatformNotification, PlatformRole, PlatformUser } from '@/types/platform'
import { buildActivity, buildBillingData, buildNotifications } from './data/billingSeed'
import { createCompanyUsers, seedCompanies, seedSubscriptionPlans } from './data/companies'
import { seedPlans } from './data/plans'
import { seedPlatformRoles } from './data/platformRoles'
import { seedPlatformUsers } from './data/platformUsers'

/**
 * The mock "database" behind the Super Admin screens.
 *
 * - There is one separate store per environment, so Sandbox changes never
 *   touch Production data (and the other way round).
 * - Changes are saved in sessionStorage, so they survive a page reload but
 *   reset when the tab is closed.
 * - Only mock services (src/services/...) read or change it. Screens never import it.
 *
 * When the real backend is connected (VITE_USE_MOCK_API=false) this file is not used.
 */
export interface PlatformStore {
  companies: Company[]
  companyUsers: CompanyUser[]
  plans: SubscriptionPlan[]
  subscriptions: Subscription[]
  invoices: Invoice[]
  transactions: Transaction[]
  roles: PlatformRole[]
  users: PlatformUser[]
  activity: ActivityEvent[]
  notifications: PlatformNotification[]
}

/** Bump this when the seed data changes shape, so old saved copies are ignored. */
const STORE_VERSION = 1
const storageKey = (environment: EnvironmentId) => `stockpulse.mock.platform.v${STORE_VERSION}.${environment}`

const stores: Partial<Record<EnvironmentId, PlatformStore>> = {}

/** Fresh data for one environment, built from the seed files. */
function createStore(environment: EnvironmentId): PlatformStore {
  // structuredClone: the store gets its own copy, so edits never change the seed arrays.
  const companies = structuredClone(seedCompanies.filter((company) => company.environment === environment))
  const plans = structuredClone(seedPlans)
  const billing = buildBillingData(companies, seedSubscriptionPlans, plans)

  return {
    companies,
    companyUsers: companies.flatMap(createCompanyUsers),
    plans,
    ...billing,
    roles: structuredClone(seedPlatformRoles),
    users: structuredClone(seedPlatformUsers),
    activity: buildActivity(companies, billing),
    notifications: buildNotifications(companies, billing),
  }
}

export function currentEnvironment(): EnvironmentId {
  return getStoredEnvironment() ?? 'production'
}

/** The store for the selected environment (created on first use). */
export function getPlatformStore(environment: EnvironmentId = currentEnvironment()): PlatformStore {
  if (!stores[environment]) {
    const saved = sessionStorage.getItem(storageKey(environment))
    stores[environment] = saved ? (JSON.parse(saved) as PlatformStore) : createStore(environment)
  }
  return stores[environment]
}

/** Call after every change so it is kept across page reloads. */
export function saveStore(environment: EnvironmentId = currentEnvironment()): void {
  const store = stores[environment]
  if (store) sessionStorage.setItem(storageKey(environment), JSON.stringify(store))
}

/** Next free company code, e.g. "CMP-1015". */
export function nextCompanyCode(store: PlatformStore): string {
  const highest = Math.max(1000, ...store.companies.map((company) => Number(company.code.replace(/\D/g, '')) || 0))
  return `CMP-${highest + 1}`
}

/** Add a line to the activity feed (newest first). */
export function logActivity(store: PlatformStore, event: Omit<ActivityEvent, 'id' | 'createdAt'>): void {
  store.activity.unshift({ ...event, id: `act-${Date.now()}-${store.activity.length}`, createdAt: new Date().toISOString() })
}
