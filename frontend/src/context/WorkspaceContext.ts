import { createContext } from 'react'
import type { WorkspaceContext } from '@/types/workspace'

/**
 * Shape of the company workspace context (company portal only).
 * The state lives in WorkspaceProvider.tsx; components read it with useWorkspace().
 */
export interface WorkspaceContextValue {
  /** Company header and the facilities the user may see. Undefined while loading. */
  workspace?: WorkspaceContext
  /** 'all' or a facility id: the warehouse/branch picked in the top bar. */
  selectedFacilityId: string
  selectFacility: (facilityId: string) => void
  /** Reload after facilities or the company profile change. */
  reloadWorkspace: () => void
}

export const WorkspaceContextObject = createContext<WorkspaceContextValue | null>(null)
