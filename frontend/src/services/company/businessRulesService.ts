import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { logCompanyActivity, requireWorkspace } from '@/mocks/workspaceStore'
import type { BusinessRules } from '@/types/workspace'
import { findUnknownTokens, hasCounterToken } from '@/utils/numbering'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Numbering, costing and approval rules (Set 03, screen 7).
 * Orders, receipts and invoices take their numbers from here; stock valuation
 * uses the costing method; approvals use the limits.
 */
export const businessRulesService = {
  /** GET /company/settings/rules */
  async get(): Promise<BusinessRules> {
    if (!USE_MOCK_API) return http.get('/company/settings/rules')

    await simulateNetworkDelay(300)
    return structuredClone(requireWorkspace().workspace.rules)
  },

  /** PUT /company/settings/rules */
  async update(input: BusinessRules): Promise<BusinessRules> {
    if (!USE_MOCK_API) return http.put('/company/settings/rules', input)

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()

    // The backend re-checks everything the form checks.
    for (const series of input.numbering) {
      if (!hasCounterToken(series.pattern) || findUnknownTokens(series.pattern).length > 0) {
        throw new ApiError(`The numbering pattern "${series.pattern}" is not valid.`, 400, 'INVALID_PATTERN')
      }
      const current = workspace.rules.numbering.find((item) => item.documentType === series.documentType)
      // Counters may only go forward, so a number is never issued twice.
      if (current && series.nextSequence < current.nextSequence) {
        throw new ApiError("A document counter can't be moved backwards (numbers must never repeat).", 400, 'SEQUENCE_BACKWARDS')
      }
    }
    if (input.approvals.warehouseManagerLimit < input.approvals.purchaseOfficerLimit) {
      throw new ApiError("The Warehouse Manager limit can't be lower than the Purchase Officer limit.", 400, 'INVALID_LIMITS')
    }

    const costingChanged = workspace.rules.inventory.costingMethod !== input.inventory.costingMethod
    workspace.rules = structuredClone(input)
    logCompanyActivity(workspace, {
      kind: 'settings',
      message: costingChanged
        ? `Costing method changed to ${input.inventory.costingMethod === 'fifo' ? 'FIFO' : 'Weighted Average'} (applies to new stock movements)`
        : 'Numbering, costing and approval rules updated',
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return structuredClone(workspace.rules)
  },
}
