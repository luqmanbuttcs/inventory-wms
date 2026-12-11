import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/config/app'
import { useAsync } from '@/hooks/useAsync'
import { workspaceService } from '@/services/company/workspaceService'
import { WorkspaceContextObject } from './WorkspaceContext'

/**
 * Loads the signed-in user's company (name, logo, facilities) once for all company pages,
 * and remembers which warehouse/branch is selected in the top bar.
 * Pages showing warehouse-specific data read the selection with useWorkspace().
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const loadContext = useCallback(() => workspaceService.getContext(), [])
  const { data: workspace, reload } = useAsync(loadContext)
  const [savedSelection, setSavedSelection] = useState(() => sessionStorage.getItem(STORAGE_KEYS.selectedFacility) ?? 'all')

  const selectFacility = useCallback((facilityId: string) => {
    sessionStorage.setItem(STORAGE_KEYS.selectedFacility, facilityId)
    setSavedSelection(facilityId)
  }, [])

  // If the saved facility is no longer visible (deactivated, other user...), fall back to "all".
  const selectedFacilityId =
    savedSelection !== 'all' && workspace && !workspace.facilities.some((facility) => facility.id === savedSelection) ? 'all' : savedSelection

  const value = useMemo(
    () => ({ workspace, selectedFacilityId, selectFacility, reloadWorkspace: reload }),
    [workspace, selectedFacilityId, selectFacility, reload],
  )
  return <WorkspaceContextObject.Provider value={value}>{children}</WorkspaceContextObject.Provider>
}
