import { ApiError } from '@/services/api/apiError'
import type { AppNotification } from '@/types/common'
import type { Company } from '@/types/company'
import type { EnvironmentId } from '@/types/environment'
import type {
  Bin,
  Brand,
  BusinessRules,
  Category,
  CompanyActivity,
  CompanyBranding,
  CompanyRole,
  CompanyStaff,
  DocumentSettings,
  Facility,
  GeneralSettings,
  Rack,
  TaxRule,
  UnitOfMeasure,
  Zone,
} from '@/types/workspace'
import { buildWorkspace, emptySnapshot } from './data/workspaceSeed'
import { readSession } from './mockServer'
import { currentEnvironment, getPlatformStore, saveStore } from './platformStore'

/**
 * The mock "database" for company workspaces (Set 03 onwards).
 *
 * - Each company has its own workspace, saved under its own key, so one company
 *   can never read another company's data.
 * - The company's identity (name, NTN, address, warehouses summary) stays in the
 *   platform store: that's the single record the Super Admin also sees.
 * - Like the platform store: one copy per environment, kept in sessionStorage.
 *
 * Mock company services call requireWorkspace(), which works out the company
 * from the signed-in user, exactly like the real backend reads it from the token.
 */
export interface WorkspaceData {
  branding: CompanyBranding
  facilities: Facility[]
  zones: Zone[]
  racks: Rack[]
  bins: Bin[]
  general: GeneralSettings
  units: UnitOfMeasure[]
  brands: Brand[]
  categories: Category[]
  taxes: TaxRule[]
  rules: BusinessRules
  documents: DocumentSettings
  roles: CompanyRole[]
  staff: CompanyStaff[]
  activity: CompanyActivity[]
  notifications: AppNotification[]
}

const STORE_VERSION = 1
const storageKey = (environment: EnvironmentId, companyId: string) => `stockpulse.mock.workspace.v${STORE_VERSION}.${environment}.${companyId}`
const workspaces: Record<string, WorkspaceData> = {}

/** The workspace of one company (created from the seed on first use). */
export function getWorkspace(companyId: string, environment: EnvironmentId = currentEnvironment()): WorkspaceData {
  const key = storageKey(environment, companyId)
  if (!workspaces[key]) {
    const saved = sessionStorage.getItem(key)
    if (saved) {
      workspaces[key] = JSON.parse(saved) as WorkspaceData
    } else {
      const company = getPlatformStore(environment).companies.find((item) => item.id === companyId)
      if (!company) throw new ApiError('Company not found.', 404, 'NOT_FOUND')
      workspaces[key] = buildWorkspace(company)
    }
  }
  return workspaces[key]
}

export function saveWorkspace(companyId: string, environment: EnvironmentId = currentEnvironment()): void {
  const workspace = workspaces[storageKey(environment, companyId)]
  if (workspace) sessionStorage.setItem(storageKey(environment, companyId), JSON.stringify(workspace))
}

/**
 * The signed-in user's company and workspace.
 * Throws 401 when nobody from a company is signed in.
 */
export function requireWorkspace() {
  const companyId = readSession()?.user.companyId
  if (!companyId) throw new ApiError('Please sign in to your company workspace.', 401, 'UNAUTHENTICATED')
  const store = getPlatformStore()
  const company = store.companies.find((item) => item.id === companyId)
  if (!company) throw new ApiError('Company not found.', 404, 'NOT_FOUND')
  const workspace = getWorkspace(companyId)
  return {
    company,
    workspace,
    /** Save both the workspace and the company record. */
    save: () => {
      saveWorkspace(companyId)
      saveStore()
    },
  }
}

/** Add a line to the company's activity log (newest first). */
export function logCompanyActivity(workspace: WorkspaceData, event: Omit<CompanyActivity, 'id' | 'createdAt'>): void {
  workspace.activity.unshift({ ...event, id: `cact-${Date.now()}-${workspace.activity.length}`, createdAt: new Date().toISOString() })
}

/**
 * Company record <- workspace: after the company changes its facilities or staff,
 * update the summary the Super Admin sees (warehouse list, branch and staff counts).
 */
export function syncCompanySummary(company: Company, workspace: WorkspaceData): void {
  company.warehouses = workspace.facilities
    .filter((facility) => facility.kind === 'warehouse')
    .map((facility) => ({
      code: facility.code,
      name: facility.name,
      city: facility.city,
      type: facility.type === 'primary_warehouse' ? 'primary' : 'regional',
      isActive: facility.status === 'active',
    }))
  company.branchCount = workspace.facilities.filter((facility) => facility.kind === 'branch').length
  company.staffCount = workspace.staff.filter((member) => member.status !== 'deactivated').length
}

/**
 * Workspace <- company record: after a Super Admin edits the company's warehouses,
 * add new ones to the workspace and update names/cities/status of existing ones (matched by code).
 * Warehouses are never deleted here: their stock history must be kept.
 */
export function applyCompanyWarehouses(company: Company, workspace: WorkspaceData): void {
  company.warehouses.forEach((warehouse, index) => {
    const existing = workspace.facilities.find((facility) => facility.kind === 'warehouse' && facility.code === warehouse.code)
    if (existing) {
      existing.name = warehouse.name
      existing.city = warehouse.city
      existing.status = warehouse.isActive ? 'active' : 'inactive'
      existing.type = warehouse.type === 'primary' ? 'primary_warehouse' : existing.type === 'primary_warehouse' ? 'regional_warehouse' : existing.type
      return
    }
    workspace.facilities.push({
      id: `${company.id}-fac-w${Date.now()}${index}`,
      code: warehouse.code,
      name: warehouse.name,
      kind: 'warehouse',
      type: warehouse.type === 'primary' ? 'primary_warehouse' : 'regional_warehouse',
      status: warehouse.isActive ? 'active' : 'inactive',
      address: warehouse.city,
      city: warehouse.city,
      province: company.province,
      phone: company.phone,
      managerId: null,
      openingHours: 'Mon–Sat, 08:00–20:00',
      supplyWarehouseId: null,
      createdAt: new Date().toISOString(),
      snapshot: emptySnapshot(),
    })
  })
}
