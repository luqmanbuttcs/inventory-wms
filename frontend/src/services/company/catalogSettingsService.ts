import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { logCompanyActivity, requireWorkspace, type WorkspaceData } from '@/mocks/workspaceStore'
import type {
  Brand,
  CatalogSettings,
  Category,
  CategoryInput,
  GeneralSettings,
  TaxRule,
  TaxRuleInput,
  UnitInput,
  UnitOfMeasure,
} from '@/types/workspace'
import { allowedReferenceUnits } from '@/utils/units'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Units, categories, brands, taxes, currency and rounding (Set 03, screen 6).
 *
 * Products (Set 04) pick their units, category, brand and tax from these lists,
 * and every order and invoice uses the currency, rounding and pricing mode.
 * Records in use are archived (isActive = false), never deleted.
 */

function assertUniqueCode<T extends { id: string; code: string }>(items: T[], code: string, label: string, ignoreId?: string): void {
  if (items.some((item) => item.id !== ignoreId && item.code.toLowerCase() === code.trim().toLowerCase())) {
    throw new ApiError(`${label} code "${code.trim().toUpperCase()}" is already used.`, 409, 'CODE_TAKEN')
  }
}

function log(workspace: WorkspaceData, message: string): void {
  logCompanyActivity(workspace, { kind: 'settings', message, actor: currentActorName(), facilityId: null })
}

function findById<T extends { id: string }>(items: T[], id: string, label: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new ApiError(`${label} not found.`, 404, 'NOT_FOUND')
  return item
}

function validateUnit(workspace: WorkspaceData, input: UnitInput, unit: UnitOfMeasure | null): void {
  assertUniqueCode(workspace.units, input.code, 'Unit', unit?.id)
  if (input.referenceUnitId === null) return
  const allowed = allowedReferenceUnits(unit, input.kind, workspace.units)
  if (!allowed.some((candidate) => candidate.id === input.referenceUnitId)) {
    throw new ApiError('Choose an active unit of the same kind that is not defined in terms of this unit.', 400, 'INVALID_REFERENCE_UNIT')
  }
  if (!(input.factor > 0)) throw new ApiError('The conversion factor must be greater than zero.', 400, 'INVALID_FACTOR')
}

export const catalogSettingsService = {
  /** GET /company/settings/catalog */
  async get(): Promise<CatalogSettings> {
    if (!USE_MOCK_API) return http.get('/company/settings/catalog')

    await simulateNetworkDelay(300)
    const { workspace } = requireWorkspace()
    const { general, units, brands, categories, taxes } = workspace
    return structuredClone({ general, units, brands, categories, taxes })
  },

  /** PUT /company/settings/general */
  async updateGeneral(input: GeneralSettings): Promise<GeneralSettings> {
    if (!USE_MOCK_API) return http.put('/company/settings/general', input)

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    workspace.general = { ...input }
    log(
      workspace,
      `Currency, rounding and pricing settings updated (${input.currency}, ${input.pricingMode === 'inclusive' ? 'tax-inclusive' : 'tax-exclusive'} prices)`,
    )
    save()
    return workspace.general
  },

  /** POST /company/units  or  PUT /company/units/:id */
  async saveUnit(input: UnitInput, unitId?: string): Promise<UnitOfMeasure> {
    if (!USE_MOCK_API) return unitId ? http.put(`/company/units/${unitId}`, input) : http.post('/company/units', input)

    await simulateNetworkDelay()
    requirePermission('settings', unitId ? 'update' : 'create')
    const { workspace, save } = requireWorkspace()
    const existing = unitId ? findById(workspace.units, unitId, 'Unit') : null
    if (existing && existing.kind !== input.kind)
      throw new ApiError("A unit's kind (count, weight…) can't change once created.", 400, 'KIND_LOCKED')
    validateUnit(workspace, input, existing)

    const values = {
      ...input,
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      factor: input.referenceUnitId ? input.factor : 1,
    }
    const unit: UnitOfMeasure = existing ? Object.assign(existing, values) : { id: `uom-${Date.now()}`, isActive: true, ...values }
    if (!existing) workspace.units.push(unit)
    log(workspace, `Unit ${unit.code} (${unit.name}) ${existing ? 'updated' : 'added'}`)
    save()
    return unit
  },

  /** POST /company/units/:id/status  { isActive } */
  async setUnitActive(unitId: string, isActive: boolean): Promise<UnitOfMeasure> {
    if (!USE_MOCK_API) return http.post(`/company/units/${unitId}/status`, { isActive })

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    const unit = findById(workspace.units, unitId, 'Unit')
    if (!isActive) {
      if (unit.referenceUnitId === null)
        throw new ApiError(`${unit.code} is a base unit; other units are defined in it, so it can't be archived.`, 400, 'BASE_UNIT')
      const dependants = workspace.units.filter((item) => item.referenceUnitId === unit.id && item.isActive)
      if (dependants.length)
        throw new ApiError(
          `Archive ${dependants.map((item) => item.code).join(', ')} first: they are defined in ${unit.code}.`,
          400,
          'UNIT_IN_USE',
        )
    }
    unit.isActive = isActive
    log(workspace, `Unit ${unit.code} ${isActive ? 'restored' : 'archived'}`)
    save()
    return unit
  },

  /** POST /company/categories  or  PUT /company/categories/:id */
  async saveCategory(input: CategoryInput, categoryId?: string): Promise<Category> {
    if (!USE_MOCK_API) return categoryId ? http.put(`/company/categories/${categoryId}`, input) : http.post('/company/categories', input)

    await simulateNetworkDelay()
    requirePermission('settings', categoryId ? 'update' : 'create')
    const { workspace, save } = requireWorkspace()
    assertUniqueCode(workspace.categories, input.code, 'Category', categoryId)
    const values = { ...input, code: input.code.trim().toUpperCase(), name: input.name.trim(), description: input.description.trim() }
    const existing = categoryId ? findById(workspace.categories, categoryId, 'Category') : null
    const category: Category = existing
      ? Object.assign(existing, values)
      : { id: `cat-${Date.now()}`, productCount: 0, isActive: true, ...values }
    if (!existing) workspace.categories.push(category)
    log(workspace, `Category "${category.name}" ${existing ? 'updated' : 'added'}`)
    save()
    return category
  },

  /** POST /company/categories/:id/status  { isActive } */
  async setCategoryActive(categoryId: string, isActive: boolean): Promise<Category> {
    if (!USE_MOCK_API) return http.post(`/company/categories/${categoryId}/status`, { isActive })

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    const category = findById(workspace.categories, categoryId, 'Category')
    category.isActive = isActive
    log(workspace, `Category "${category.name}" ${isActive ? 'restored' : 'archived'}`)
    save()
    return category
  },

  /** POST /company/brands */
  async createBrand(name: string): Promise<Brand> {
    if (!USE_MOCK_API) return http.post('/company/brands', { name })

    await simulateNetworkDelay(300)
    requirePermission('settings', 'create')
    const { workspace, save } = requireWorkspace()
    const trimmed = name.trim()
    if (workspace.brands.some((brand) => brand.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new ApiError(`Brand "${trimmed}" already exists.`, 409, 'NAME_TAKEN')
    }
    const brand: Brand = { id: `brand-${Date.now()}`, name: trimmed, isActive: true }
    workspace.brands.push(brand)
    save()
    return brand
  },

  /** POST /company/taxes  or  PUT /company/taxes/:id */
  async saveTax(input: TaxRuleInput, taxId?: string): Promise<TaxRule> {
    if (!USE_MOCK_API) return taxId ? http.put(`/company/taxes/${taxId}`, input) : http.post('/company/taxes', input)

    await simulateNetworkDelay()
    requirePermission('settings', taxId ? 'update' : 'create')
    const { workspace, save } = requireWorkspace()
    assertUniqueCode(workspace.taxes, input.code, 'Tax', taxId)
    if (input.kind === 'exempt' && input.rate !== 0) throw new ApiError('An exempt tax rule must have a 0% rate.', 400, 'INVALID_RATE')
    const values = { ...input, code: input.code.trim().toUpperCase(), name: input.name.trim(), description: input.description.trim() }
    const existing = taxId ? findById(workspace.taxes, taxId, 'Tax rule') : null
    const tax: TaxRule = existing
      ? Object.assign(existing, values)
      : { id: `tax-${Date.now()}`, isDefault: false, isActive: true, ...values }
    if (!existing) workspace.taxes.push(tax)
    log(workspace, `Tax rule ${tax.code} (${tax.rate}%) ${existing ? 'updated' : 'added'}`)
    save()
    return tax
  },

  /** POST /company/taxes/:id/default */
  async setDefaultTax(taxId: string): Promise<void> {
    if (!USE_MOCK_API) return http.post(`/company/taxes/${taxId}/default`)

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    const tax = findById(workspace.taxes, taxId, 'Tax rule')
    if (!tax.isActive) throw new ApiError('Restore this tax rule before making it the default.', 400, 'TAX_INACTIVE')
    for (const item of workspace.taxes) item.isDefault = item.id === taxId
    log(workspace, `Default tax rule set to ${tax.code} (${tax.rate}%)`)
    save()
  },

  /** POST /company/taxes/:id/status  { isActive } */
  async setTaxActive(taxId: string, isActive: boolean): Promise<TaxRule> {
    if (!USE_MOCK_API) return http.post(`/company/taxes/${taxId}/status`, { isActive })

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    const tax = findById(workspace.taxes, taxId, 'Tax rule')
    if (!isActive && tax.isDefault) throw new ApiError('Choose another default tax rule before archiving this one.', 400, 'DEFAULT_TAX')
    tax.isActive = isActive
    log(workspace, `Tax rule ${tax.code} ${isActive ? 'restored' : 'archived'}`)
    save()
    return tax
  },
}
