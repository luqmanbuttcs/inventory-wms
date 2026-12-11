import type { CSSProperties } from 'react'
import type { CompanyBranding, DocumentTemplate, TemplateDocumentType } from '@/types/workspace'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

/**
 * A small, realistic sample of a printed document with the company's branding.
 * Used live on the Company Profile page (branding preview) and on the
 * Document Settings page (template preview), so both always look the same.
 */
export interface PreviewCompany {
  name: string
  address: string
  city: string
  taxNumber: string
  email: string
  phone: string
}

interface DocumentPreviewProps {
  documentType: TemplateDocumentType
  company: PreviewCompany
  branding: CompanyBranding
  /** Leave out to preview the standard layout. */
  template?: DocumentTemplate
  /** e.g. "INV-2026-04412" from the numbering settings. */
  documentNumber?: string
}

const TITLES: Record<TemplateDocumentType, string> = {
  purchase_order: 'Purchase Order',
  sales_invoice: 'Sales Tax Invoice',
  delivery_note: 'Delivery Challan',
  goods_receipt: 'Goods Receipt Note',
}

const SAMPLE_NUMBERS: Record<TemplateDocumentType, string> = {
  purchase_order: 'PO-2026-0891',
  sales_invoice: 'INV-2026-04412',
  delivery_note: 'DN-2026-1207',
  goods_receipt: 'GRN-2612-104',
}

/** Who the document is addressed to. */
const PARTIES: Record<TemplateDocumentType, { label: string; name: string; detail: string }> = {
  purchase_order: { label: 'Supplier', name: 'Karachi Foods (Pvt.) Ltd.', detail: 'S.I.T.E. Area, Karachi · NTN 1234567-8' },
  sales_invoice: { label: 'Bill to', name: 'Madina Cash & Carry', detail: 'G.T. Road, Shahdara, Lahore · STRN 3277876109876' },
  delivery_note: { label: 'Deliver to', name: 'Madina Cash & Carry', detail: 'G.T. Road, Shahdara, Lahore' },
  goods_receipt: { label: 'Received from', name: 'Karachi Foods (Pvt.) Ltd.', detail: 'Against PO-2026-0887' },
}

const SAMPLE_LINES = [
  { sku: 'TPL-DAN-950', name: 'Tapal Danedar 950 g', unit: 'CTN', qty: 12, price: 21_480, batch: 'B2611-07', expiry: 'Nov 2027' },
  { sku: 'DLD-OIL-5L', name: 'Dalda Cooking Oil 5 L', unit: 'CTN', qty: 8, price: 14_250, batch: 'D2610-22', expiry: 'Apr 2027' },
]

const SALES_TAX_RATE = 0.18

export function DocumentPreview({ documentType, company, branding, template, documentNumber }: DocumentPreviewProps) {
  const layout = template?.layout ?? 'standard'
  const showLogo = template?.showLogo ?? true
  const showTaxNumbers = template?.showTaxNumbers ?? true
  const showPrices = documentType === 'purchase_order' || documentType === 'sales_invoice'
  const showBatch = layout === 'detailed'
  const isThermal = template?.paperSize === 'thermal_80mm'
  const party = PARTIES[documentType]
  const accent = { '--doc-accent': branding.accentColor || '#00375e' } as CSSProperties

  const subtotal = SAMPLE_LINES.reduce((sum, line) => sum + line.qty * line.price, 0)
  const tax = Math.round(subtotal * SALES_TAX_RATE)

  return (
    <div
      style={accent}
      className={cn(
        'mx-auto flex w-full flex-col gap-3 overflow-hidden rounded-md border border-outline-variant bg-white p-4 text-on-surface shadow-sm',
        layout === 'compact' ? 'text-[11px]' : 'text-xs',
        isThermal ? 'max-w-[280px]' : 'max-w-full',
      )}
      aria-label={`${TITLES[documentType]} preview`}
    >
      <div className="h-1 rounded-full bg-[var(--doc-accent)]" aria-hidden="true" />
      <div className={cn('flex gap-3', isThermal ? 'flex-col items-center text-center' : 'items-start justify-between')}>
        <div className={cn('flex gap-2', isThermal && 'flex-col items-center')}>
          {showLogo && (
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded border border-outline-variant bg-surface-low text-[10px] font-semibold text-[var(--doc-accent)]">
              {branding.logoDataUrl ? <img src={branding.logoDataUrl} alt="" className="size-full object-contain" /> : 'LOGO'}
            </span>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-[var(--doc-accent)]">{company.name || 'Company name'}</p>
            {branding.tagline && <p className="text-on-surface-variant italic">{branding.tagline}</p>}
            <p className="text-on-surface-variant">{[company.address, company.city].filter(Boolean).join(', ')}</p>
            <p className="text-on-surface-variant">{[company.phone, company.email].filter(Boolean).join(' · ')}</p>
            {showTaxNumbers && (
              <p className="text-on-surface-variant">
                NTN {company.taxNumber || '—'}
                {branding.salesTaxNumber && ` · STRN ${branding.salesTaxNumber}`}
              </p>
            )}
          </div>
        </div>
        <div className={cn(!isThermal && 'text-right')}>
          <p className="text-sm font-semibold tracking-wide text-[var(--doc-accent)] uppercase">{TITLES[documentType]}</p>
          <p className="font-mono whitespace-nowrap">{documentNumber ?? SAMPLE_NUMBERS[documentType]}</p>
          <p className="text-on-surface-variant">12 Dec 2026</p>
        </div>
      </div>

      <div className="rounded border border-outline-variant bg-surface-low px-3 py-2">
        <p className="text-on-surface-variant">{party.label}</p>
        <p className="font-semibold">{party.name}</p>
        <p className="text-on-surface-variant">{party.detail}</p>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-b-2 border-[var(--doc-accent)] text-on-surface-variant">
            <th scope="col" className="py-1">
              Item
            </th>
            {showBatch && (
              <th scope="col" className="py-1">
                Batch / Expiry
              </th>
            )}
            <th scope="col" className="py-1 text-right">
              Qty
            </th>
            {showPrices && (
              <th scope="col" className="py-1 text-right">
                Amount
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {SAMPLE_LINES.map((line) => (
            <tr key={line.sku} className="border-b border-outline-variant">
              <td className="py-1">
                {line.name}
                {layout !== 'compact' && <span className="block font-mono text-[10px] text-on-surface-variant">{line.sku}</span>}
              </td>
              {showBatch && (
                <td className="py-1">
                  {line.batch}
                  <span className="block text-on-surface-variant">{line.expiry}</span>
                </td>
              )}
              <td className="py-1 text-right whitespace-nowrap">
                {line.qty} {line.unit}
              </td>
              {showPrices && <td className="py-1 text-right font-mono whitespace-nowrap">{formatCurrency(line.qty * line.price)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      {showPrices && (
        <dl className="ml-auto grid w-full max-w-56 grid-cols-2 gap-x-3 gap-y-0.5">
          <dt className="text-on-surface-variant">Subtotal</dt>
          <dd className="text-right font-mono">{formatCurrency(subtotal)}</dd>
          <dt className="text-on-surface-variant">Sales tax 18%</dt>
          <dd className="text-right font-mono">{formatCurrency(tax)}</dd>
          <dt className="font-semibold">Total</dt>
          <dd className="text-right font-mono font-semibold">{formatCurrency(subtotal + tax)}</dd>
        </dl>
      )}

      {template?.terms && (
        <p className="text-on-surface-variant">
          <span className="font-semibold text-on-surface">Terms: </span>
          {template.terms}
        </p>
      )}
      {template?.showSignature && (
        <div className="mt-2 flex justify-end">
          <span className="w-32 border-t border-on-surface-variant pt-1 text-center text-on-surface-variant">Authorised signature</span>
        </div>
      )}
      <p className="border-t border-outline-variant pt-2 text-center text-[10px] text-on-surface-variant">
        {template?.footerNote || 'Computer-generated document.'}
        {branding.socialLink && ` · ${branding.socialLink}`}
      </p>
    </div>
  )
}
