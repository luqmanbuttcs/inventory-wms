import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore } from '@/mocks/platformStore'
import { logCompanyActivity, requireWorkspace } from '@/mocks/workspaceStore'
import type { CompanyProfile, CompanyProfileInput } from '@/types/workspace'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'

/**
 * Company profile & branding (Set 03, screen 2).
 * Identity fields update the company record the Super Admin sees;
 * branding is the company's own.
 */
export const companyProfileService = {
  /** GET /company/profile */
  async get(): Promise<CompanyProfile> {
    if (!USE_MOCK_API) return http.get('/company/profile')

    await simulateNetworkDelay(300)
    const { company, workspace } = requireWorkspace()
    const { name, slug, code, email, phone, website, address, city, province, country, taxNumber } = company
    return {
      identity: { name, slug, code, email, phone, website, address, city, province, country, taxNumber },
      branding: { ...workspace.branding },
    }
  },

  /** PUT /company/profile */
  async update(input: CompanyProfileInput): Promise<CompanyProfile> {
    if (!USE_MOCK_API) return http.put('/company/profile', input)

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { company, workspace, save } = requireWorkspace()

    // Company names are unique on the platform (the same rule as the Super Admin form).
    const name = input.identity.name.trim()
    const nameTaken = getPlatformStore().companies.some((item) => item.id !== company.id && item.name.toLowerCase() === name.toLowerCase())
    if (nameTaken) throw new ApiError('Another company is already registered with this name.', 409, 'NAME_TAKEN')

    Object.assign(company, input.identity, { name })
    workspace.branding = { ...input.branding }
    logCompanyActivity(workspace, {
      kind: 'settings',
      message: 'Company profile and branding updated',
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return companyProfileService.get()
  },
}
