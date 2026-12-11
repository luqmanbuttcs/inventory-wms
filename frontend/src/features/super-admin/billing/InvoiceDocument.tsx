import { Boxes } from 'lucide-react'
import { PLATFORM_LEGAL_ENTITY } from '@/config/app'
import type { Invoice } from '@/types/billing'
import { formatCurrency, formatDate } from '@/utils/format'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { BILLING_CYCLE_LABELS, INVOICE_STATUS } from '../platformOptions'

/**
 * The invoice itself, laid out like a printed tax invoice.
 * Used in the preview modal and on the print page (so both always match).
 */
export function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const taxPercent = Math.round(invoice.taxRate * 100)

  return (
    <article className="flex flex-col gap-6 bg-surface text-on-surface" aria-label={`Invoice ${invoice.number}`}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary text-on-primary">
            <Boxes className="size-5" aria-hidden="true" />
          </span>
          <div className="text-body-sm">
            <p className="text-label-lg">{PLATFORM_LEGAL_ENTITY.name}</p>
            <p className="text-on-surface-variant">{PLATFORM_LEGAL_ENTITY.address}</p>
            <p className="text-on-surface-variant">NTN: {PLATFORM_LEGAL_ENTITY.taxNumber}</p>
            <p className="text-on-surface-variant">{PLATFORM_LEGAL_ENTITY.email}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-headline-sm">Tax Invoice</p>
          <p className="font-mono text-mono-md">{invoice.number}</p>
          <div className="mt-1">
            <StatusBadge status={invoice.status} styles={INVOICE_STATUS} />
          </div>
        </div>
      </header>

      <div className="grid gap-4 rounded-md border border-outline-variant p-4 sm:grid-cols-2">
        <div className="text-body-sm">
          <p className="text-label-md text-on-surface-variant">Bill to</p>
          <p className="text-label-lg">{invoice.companyName}</p>
          <p className="text-on-surface-variant">{invoice.companyAddress}</p>
          <p className="text-on-surface-variant">NTN: {invoice.companyTaxNumber}</p>
        </div>
        <dl className="grid grid-cols-2 gap-1 text-body-sm sm:text-right">
          <dt className="text-on-surface-variant">Issue date</dt>
          <dd>{formatDate(invoice.issueDate)}</dd>
          <dt className="text-on-surface-variant">Due date</dt>
          <dd>{formatDate(invoice.dueDate)}</dd>
          <dt className="text-on-surface-variant">Paid on</dt>
          <dd>{formatDate(invoice.paidAt)}</dd>
        </dl>
      </div>

      <table className="w-full text-left text-body-sm">
        <caption className="sr-only">Invoice lines</caption>
        <thead>
          <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
            <th scope="col" className="py-2">Description</th>
            <th scope="col" className="py-2 text-right">Qty</th>
            <th scope="col" className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-outline-variant">
            <td className="py-3">
              StockPulse {invoice.planName} plan – {BILLING_CYCLE_LABELS[invoice.billingCycle].toLowerCase()} subscription
              <br />
              <span className="text-on-surface-variant">
                Service period {formatDate(invoice.periodStart)} – {formatDate(invoice.periodEnd)}
              </span>
            </td>
            <td className="py-3 text-right">1</td>
            <td className="py-3 text-right font-mono">{formatCurrency(invoice.subtotal)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="pt-3 text-right font-normal text-on-surface-variant">Subtotal</th>
            <td className="pt-3 text-right font-mono">{formatCurrency(invoice.subtotal)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={2} className="pt-1 text-right font-normal text-on-surface-variant">Sales tax on services ({taxPercent}%)</th>
            <td className="pt-1 text-right font-mono">{formatCurrency(invoice.taxAmount)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={2} className="pt-2 text-right text-label-lg">Total (PKR)</th>
            <td className="pt-2 text-right font-mono text-label-lg">{formatCurrency(invoice.total)}</td>
          </tr>
        </tfoot>
      </table>

      {invoice.note && (
        <p className="rounded-md bg-surface-low p-3 text-body-sm text-on-surface-variant">
          <span className="text-label-md text-on-surface">Note: </span>
          {invoice.note}
        </p>
      )}
      <p className="text-label-sm text-on-surface-variant">This is a computer-generated invoice and does not need a signature.</p>
    </article>
  )
}
