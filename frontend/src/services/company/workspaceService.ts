import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { canSeeAllFacilities, currentStaff, visibleFacilities } from '@/mocks/workspaceQueries'
import { requireWorkspace } from '@/mocks/workspaceStore'
import type { WorkspaceContext } from '@/types/workspace'
import { initialsOf } from '@/utils/format'
import { http } from '../api/httpClient'

/**
 * The company header and facility list for the top bar of every company page.
 *
 * Note for every company service: the API never takes a company id. The backend
 * reads the company from the signed-in user's token, so a user can only ever
 * reach their own company's data.
 */
export const workspaceService = {
  /** GET /company/context */
  async getContext(): Promise<WorkspaceContext> {
    if (!USE_MOCK_API) return http.get('/company/context')

    await simulateNetworkDelay(200)
    const { company, workspace } = requireWorkspace()
    const member = currentStaff(workspace)
    return {
      company: {
        id: company.id,
        name: company.name,
        code: company.code,
        initials: initialsOf(company.name),
        logoDataUrl: workspace.branding.logoDataUrl,
      },
      facilities: visibleFacilities(workspace).map(({ id, code, name, kind, status, city }) => ({ id, code, name, kind, status, city })),
      roleName: workspace.roles.find((role) => role.id === member?.roleId)?.name ?? '',
      canSeeAllFacilities: canSeeAllFacilities(workspace),
    }
  },
}
