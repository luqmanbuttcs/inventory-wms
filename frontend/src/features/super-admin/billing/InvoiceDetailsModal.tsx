import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Ban, Lock, Printer } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { TextArea } from '@/components/form/TextArea'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { superAdminPaths } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { invoiceService, isInvoiceFinal } from '@/services/platform/invoiceService'
import type { Invoice } from '@/types/billing'
import { InvoiceDocument } from './InvoiceDocument'

/**
 * Invoice preview. Final invoices (paid, refunded, void) are read-only;
 * an unpaid invoice can be voided by users with billing:manage.
 */
interface InvoiceDetailsModalProps {
  invoice: Invoice | null
  onClose: () => void
  onChanged: () => void
}

export function InvoiceDetailsModal({ invoice, onClose, onChanged }: InvoiceDetailsModalProps) {
  const { can } = usePermissions()
  const toast = useToast()
  const navigate = useNavigate()
  const [isVoidOpen, setIsVoidOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [isVoiding, setIsVoiding] = useState(false)

  const isFinal = invoice ? isInvoiceFinal(invoice) : true
  const canVoid = !isFinal && can('billing', 'manage')

  async function handleVoid() {
    if (!invoice) return
    setIsVoiding(true)
    try {
      await invoiceService.voidInvoice(invoice.id, reason.trim())
      toast.success(`Invoice ${invoice.number} has been voided.`)
      setIsVoidOpen(false)
      setReason('')
      onChanged()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsVoiding(false)
    }
  }

  return (
    <>
      <Modal
        open={invoice !== null && !isVoidOpen}
        onClose={onClose}
        title={invoice ? `Invoice ${invoice.number}` : 'Invoice'}
        size="lg"
        footer={
          invoice && (
            <>
              {canVoid && (
                <Button variant="ghost" className="mr-auto text-error hover:bg-error-container" leftIcon={<Ban className="size-4" aria-hidden="true" />} onClick={() => setIsVoidOpen(true)}>
                  Void invoice
                </Button>
              )}
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button leftIcon={<Printer className="size-4" aria-hidden="true" />} onClick={() => navigate(superAdminPaths.invoicePrint(invoice.id))}>
                Print / Save as PDF
              </Button>
            </>
          )
        }
      >
        {invoice && (
          <div className="flex flex-col gap-4">
            {isFinal && (
              <Alert variant="info" icon={Lock}>
                This invoice is final. It can be viewed and printed, but not edited.
              </Alert>
            )}
            <InvoiceDocument invoice={invoice} />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={isVoidOpen}
        title={`Void ${invoice?.number}?`}
        message="The company will no longer be asked to pay this invoice. This can't be undone."
        confirmLabel="Void invoice"
        isLoading={isVoiding}
        confirmDisabled={reason.trim().length < 5}
        onConfirm={handleVoid}
        onClose={() => setIsVoidOpen(false)}
      >
        <FormField label="Reason" htmlFor="void-reason" required hint="At least 5 characters. Saved on the invoice.">
          <TextArea id="void-reason" rows={2} value={reason} onChange={(event) => setReason(event.target.value)} />
        </FormField>
      </ConfirmDialog>
    </>
  )
}
