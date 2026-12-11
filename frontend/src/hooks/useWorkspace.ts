import { useContext } from 'react'
import { WorkspaceContextObject } from '@/context/WorkspaceContext'

/**
 * The current company and selected warehouse/branch. Must be used inside the company portal:
 *
 *   const { workspace, selectedFacilityId } = useWorkspace()
 */
export function useWorkspace() {
  const context = useContext(WorkspaceContextObject)
  if (!context) throw new Error('useWorkspace must be used inside <WorkspaceProvider>')
  return context
}
