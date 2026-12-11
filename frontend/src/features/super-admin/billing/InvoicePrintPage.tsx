import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { invoiceService } from '@/services/platform/invoiceService'
import { InvoiceDocument } from './InvoiceDocument'

/**
 * Printable invoice. "Print / Save as PDF" opens the browser's print dialog,
 * where "Save as PDF" downloads the invoice. The sidebar and top bar are hidden
 * when printing (see the print: classes in AppShell).
 *
 * With the real backend, a server-generated PDF could be offered here too.
 */
export function InvoicePrintPage() {
  const { invoiceId = '' } = useParams()
  const navigate = useNavigate()
  const loadInvoice = useCallback(() => invoiceService.get(invoiceId), [invoiceId])
  const { data: invoice, error } = useAsync(loadInvoice)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap justify-between gap-3 print:hidden">
        <Button variant="secondary" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />} onClick={() => navigate(-1)}>
          Back
        </Button>
        <Button leftIcon={<Printer className="size-4" aria-hidden="true" />} disabled={!invoice} onClick={() => window.print()}>
          Print / Save as PDF
        </Button>
      </div>
      {error && <ErrorState message={error} />}
      {!invoice && !error && <LoadingState label="Loading invoice…" />}
      {invoice && (
        <Card className="print:border-0 print:p-0 print:shadow-none">
          <InvoiceDocument invoice={invoice} />
        </Card>
      )}
    </div>
  )
}
