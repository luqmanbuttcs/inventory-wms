import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { getErrorMessage } from '@/services/api/apiError'
import { facilityService } from '@/services/company/facilityService'
import type { Facility } from '@/types/workspace'

/**
 * Confirms deactivating or re-activating a warehouse/branch.
 * Used on both the list and the details page, so the wording is the same everywhere.
 */
interface FacilityStatusDialogProps {
  facility: Pick<Facility, 'id' | 'name' | 'code' | 'kind' | 'status'> | null
  onClose: () => void
  onChanged: () => void
}

export function FacilityStatusDialog({ facility, onClose, onChanged }: FacilityStatusDialogProps) {
  const toast = useToast()
  const { reloadWorkspace } = useWorkspace()
  const [isSaving, setIsSaving] = useState(false)
  const isDeactivating = facility?.status === 'active'
  const noun = facility?.kind === 'warehouse' ? 'warehouse' : 'branch'

  async function handleConfirm() {
    if (!facility) return
    setIsSaving(true)
    try {
      await facilityService.setStatus(facility.id, isDeactivating ? 'inactive' : 'active')
      toast.success(`${facility.name} has been ${isDeactivating ? 'deactivated' : 're-activated'}.`)
      reloadWorkspace()
      onChanged()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ConfirmDialog
      open={facility !== null}
      title={isDeactivating ? `Deactivate ${facility?.name}?` : `Re-activate ${facility?.name}?`}
      message={
        isDeactivating
          ? `No new receipts, orders or transfers can use this ${noun}. Its stock records and history are kept, and you can re-activate it later.`
          : `This ${noun} will be available again for receipts, orders and transfers.`
      }
      confirmLabel={isDeactivating ? `Deactivate ${noun}` : `Re-activate ${noun}`}
      tone={isDeactivating ? 'danger' : 'primary'}
      isLoading={isSaving}
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
