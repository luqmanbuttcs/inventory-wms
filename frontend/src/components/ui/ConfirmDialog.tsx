import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'

/**
 * "Are you sure?" dialog for important actions (suspend, deactivate, refund...).
 *
 *   <ConfirmDialog
 *     open={!!companyToSuspend}
 *     title="Suspend company?"
 *     message="Staff will be signed out and can't log in until re-activated."
 *     confirmLabel="Suspend"
 *     tone="danger"
 *     isLoading={isSaving}
 *     onConfirm={handleSuspend}
 *     onClose={() => setCompanyToSuspend(null)}
 *   />
 *
 * Extra fields (like a "reason" box) can be passed as children.
 */
interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel: string
  tone?: 'danger' | 'primary'
  isLoading?: boolean
  /** Disable the confirm button, e.g. until a required reason is typed. */
  confirmDisabled?: boolean
  onConfirm: () => void
  onClose: () => void
  children?: ReactNode
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  tone = 'danger',
  isLoading = false,
  confirmDisabled = false,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      preventClose={isLoading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} isLoading={isLoading} disabled={confirmDisabled}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          {tone === 'danger' && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-error-container text-error">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </span>
          )}
          <div className="text-body-md text-on-surface-variant">{message}</div>
        </div>
        {children}
      </div>
    </Modal>
  )
}
