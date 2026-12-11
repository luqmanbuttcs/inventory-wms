import type { CompanyStatus } from '@/types/company'
import type { PermissionAction } from '@/types/permissions'

/**
 * Which status button a company gets, and what it needs:
 *   pending   -> "Approve"  (companies:approve)
 *   active    -> "Suspend"  (companies:manage)
 *   suspended -> "Activate" (companies:manage)
 */
export function getStatusAction(status: CompanyStatus): {
  label: string
  nextStatus: 'active' | 'suspended'
  permission: PermissionAction
  tone: 'primary' | 'danger'
} {
  if (status === 'pending') return { label: 'Approve', nextStatus: 'active', permission: 'approve', tone: 'primary' }
  if (status === 'active') return { label: 'Suspend', nextStatus: 'suspended', permission: 'manage', tone: 'danger' }
  return { label: 'Activate', nextStatus: 'active', permission: 'manage', tone: 'primary' }
}
