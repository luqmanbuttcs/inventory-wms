import { USE_MOCK_API } from '@/config/app'
import { currentActorName, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { logCompanyActivity, requireWorkspace } from '@/mocks/workspaceStore'
import type { DocumentSettings } from '@/types/workspace'
import { http } from '../api/httpClient'

/** Document templates, barcode labels, alert rules and notification preferences (Set 03, screen 8). */
export const documentSettingsService = {
  /** GET /company/settings/documents */
  async get(): Promise<DocumentSettings> {
    if (!USE_MOCK_API) return http.get('/company/settings/documents')

    await simulateNetworkDelay(300)
    return structuredClone(requireWorkspace().workspace.documents)
  },

  /** PUT /company/settings/documents */
  async update(input: DocumentSettings): Promise<DocumentSettings> {
    if (!USE_MOCK_API) return http.put('/company/settings/documents', input)

    await simulateNetworkDelay()
    requirePermission('settings', 'update')
    const { workspace, save } = requireWorkspace()
    workspace.documents = structuredClone(input)
    logCompanyActivity(workspace, {
      kind: 'settings',
      message: 'Document, label and notification preferences updated',
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return structuredClone(workspace.documents)
  },
}
