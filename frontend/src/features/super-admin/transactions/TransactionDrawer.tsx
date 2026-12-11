import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FileText, Lock, RotateCcw } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { TextArea } from '@/components/form/TextArea'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Drawer } from '@/components/ui/Modal'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { superAdminPaths } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { transactionService } from '@/services/platform/transactionService'
import type { Transaction } from '@/types/billing'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { DetailList } from '@/components/ui/DetailList'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PAYMENT_METHOD_LABELS, TRANSACTION_STATUS } from '../platformOptions'

/**
 * Details of one payment. Transactions are never edited; the only action is
 * refunding a successful payment (transactions:manage), which asks for a reason.
 */
interface TransactionDrawerProps {
  transaction: Transaction | null
  onClose: () => void
  onChanged: () => void
}

export function TransactionDrawer({ transaction, onClose, onChanged }: TransactionDrawerProps) {
  const { can } = usePermissions()
  const toast = useToast()
  const navigate = useNavigate()
  const [isRefundOpen, setIsRefundOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [isRefunding, setIsRefunding] = useState(false)

  const canRefund = transaction?.status === 'successful' && can('transactions', 'manage')

  async function handleRefund() {
    if (!transaction) return
    setIsRefunding(true)
    try {
      await transactionService.refund(transaction.id, reason.trim())
      toast.success(`Refund of ${formatCurrency(transaction.amount)} issued to ${transaction.companyName}`)
      setIsRefundOpen(false)
      setReason('')
      onChanged()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsRefunding(false)
    }
  }

  return (
    <>
      <Drawer
        open={transaction !== null && !isRefundOpen}
        onClose={onClose}
        title="Transaction Details"
        description={transaction && <span className="font-mono">{transaction.id}</span>}
        footer={
          transaction && (
            <>
              <Button variant="secondary" leftIcon={<FileText className="size-4" aria-hidden="true" />} onClick={() => navigate(superAdminPaths.invoicePrint(transaction.invoiceId))}>
                View invoice
              </Button>
              {canRefund && (
                <Button variant="danger" leftIcon={<RotateCcw className="size-4" aria-hidden="true" />} onClick={() => setIsRefundOpen(true)}>
                  Issue refund
                </Button>
              )}
            </>
          )
        }
      >
        {transaction && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-headline-sm text-on-surface">{formatCurrency(transaction.amount)}</p>
              <StatusBadge status={transaction.status} styles={TRANSACTION_STATUS} />
            </div>
            <DetailList
              items={[
                { label: 'Company', value: transaction.companyName },
                { label: 'Invoice', value: <span className="font-mono">{transaction.invoiceNumber}</span> },
                { label: 'Amount & currency', value: `${formatCurrency(transaction.amount)} (${transaction.currency})` },
                { label: 'Payment method', value: `${PAYMENT_METHOD_LABELS[transaction.method]} (${transaction.methodDetail})` },
                { label: 'Date & time', value: `${formatDateTime(transaction.createdAt)} PKT` },
                { label: 'Gateway reference', value: <span className="font-mono">{transaction.gatewayReference}</span> },
              ]}
            />
            {transaction.failureReason && <Alert variant="error" title="Payment failed">{transaction.failureReason}</Alert>}
            {transaction.refundReason && <Alert variant="warning" title="Refunded">{transaction.refundReason}</Alert>}
            {transaction.status !== 'pending' && (
              <Alert variant="info" icon={Lock}>
                Completed transactions are part of the financial ledger and can't be edited.
              </Alert>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={isRefundOpen}
        title={`Refund ${transaction ? formatCurrency(transaction.amount) : ''}?`}
        message={
          <>
            The full payment will be returned to <strong>{transaction?.companyName}</strong> through {transaction?.methodDetail}, and invoice{' '}
            {transaction?.invoiceNumber} will be marked as refunded. This can't be undone.
          </>
        }
        confirmLabel="Refund payment"
        isLoading={isRefunding}
        confirmDisabled={reason.trim().length < 5}
        onConfirm={handleRefund}
        onClose={() => setIsRefundOpen(false)}
      >
        <FormField label="Reason for refund" htmlFor="refund-reason" required hint="At least 5 characters. Saved on the transaction and invoice.">
          <TextArea id="refund-reason" rows={2} value={reason} onChange={(event) => setReason(event.target.value)} />
        </FormField>
      </ConfirmDialog>
    </>
  )
}
