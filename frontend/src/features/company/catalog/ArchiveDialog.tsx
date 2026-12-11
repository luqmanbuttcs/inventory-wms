import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'

/**
 * "Archive X?" / "Restore X?" confirmation used by the units, categories and taxes lists.
 * Archived items stay on old documents but can't be picked for new ones.
 */
export interface ArchiveTarget {
  name: string
  /** True = the item is active now, so this will archive it. */
  isActive: boolean
  run: () => Promise<unknown>
}

interface ArchiveDialogProps {
  target: ArchiveTarget | null
  onClose: () => void
  onDone: () => void
}

export function ArchiveDialog({ target, onClose, onDone }: ArchiveDialogProps) {
  const toast = useToast()
  const [isSaving, setIsSaving] = useState(false)

  async function handleConfirm() {
    if (!target) return
    setIsSaving(true)
    try {
      await target.run()
      toast.success(`${target.name} ${target.isActive ? 'archived' : 'restored'}.`)
      onDone()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ConfirmDialog
      open={target !== null}
      title={target?.isActive ? `Archive ${target.name}?` : `Restore ${target?.name}?`}
      message={
        target?.isActive
          ? 'It stays on existing documents but can no longer be chosen for new products or orders. You can restore it later.'
          : 'It can be chosen for new products and orders again.'
      }
      confirmLabel={target?.isActive ? 'Archive' : 'Restore'}
      tone={target?.isActive ? 'danger' : 'primary'}
      isLoading={isSaving}
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
