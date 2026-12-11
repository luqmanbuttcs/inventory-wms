import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { companyService } from '@/services/platform/companyService'
import type { Company } from '@/types/company'
import { getStatusAction } from './companyStatusAction'

const MESSAGES = {
  Approve: 'The company will be verified and its admin can sign in and start setting up warehouses.',
  Suspend: 'All staff of this company will be blocked from signing in until it is activated again. Their data is kept.',
  Activate: 'Staff of this company will be able to sign in again.',
}

/**
 * Confirmation dialog for approving, suspending or activating a company.
 * Pass the company to open it, or null to keep it closed.
 */
interface CompanyStatusDialogProps {
  company: Pick<Company, 'id' | 'name' | 'status'> | null
  onClose: () => void
  /** Called after the change was saved, e.g. to reload the table. */
  onChanged: () => void
}

export function CompanyStatusDialog({ company, onClose, onChanged }: CompanyStatusDialogProps) {
  const toast = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const action = company ? getStatusAction(company.status) : null

  async function handleConfirm() {
    if (!company || !action) return
    setIsSaving(true)
    try {
      await companyService.setStatus(company.id, action.nextStatus)
      toast.success(`${company.name} has been ${action.label === 'Suspend' ? 'suspended' : action.label === 'Approve' ? 'approved' : 'activated'}.`)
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
      open={company !== null}
      title={action ? `${action.label} ${company?.name}?` : ''}
      message={action ? MESSAGES[action.label as keyof typeof MESSAGES] : ''}
      confirmLabel={action ? `${action.label} company` : ''}
      tone={action?.tone}
      isLoading={isSaving}
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
