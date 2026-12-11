import { useState } from 'react'
import { Percent, Plus } from 'lucide-react'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { TaxRule } from '@/types/workspace'
import { TAX_KIND_LABELS } from '../companyOptions'
import { ArchiveDialog, type ArchiveTarget } from './ArchiveDialog'
import { TaxFormModal } from './TaxFormModal'

/** Tax rules. The default rule is given to new products; invoices calculate tax from the product's rule. */
interface TaxesSectionProps {
  taxes: TaxRule[]
  canEdit: boolean
  onChanged: () => void
}

export function TaxesSection({ taxes, canEdit, onChanged }: TaxesSectionProps) {
  const toast = useToast()
  const [form, setForm] = useState<{ open: boolean; tax: TaxRule | null }>({ open: false, tax: null })
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null)

  async function makeDefault(tax: TaxRule) {
    try {
      await catalogSettingsService.setDefaultTax(tax.id)
      toast.success(`${tax.code} is now the default tax for new products.`)
      onChanged()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const columns: Column<TaxRule>[] = [
    {
      header: 'Tax Rule',
      cell: (tax) => (
        <div className="flex flex-col">
          <span className="text-label-lg">
            {tax.name}
            {tax.isDefault && (
              <Badge tone="primary" className="ml-2">
                Default
              </Badge>
            )}
          </span>
          <span className="font-mono text-mono-sm text-on-surface-variant">{tax.code}</span>
        </div>
      ),
    },
    { header: 'Type', cell: (tax) => TAX_KIND_LABELS[tax.kind] },
    { header: 'Rate', cell: (tax) => `${tax.rate}%`, className: 'text-right' },
    { header: 'Applies to', cell: (tax) => <span className="text-body-sm text-on-surface-variant">{tax.description || '—'}</span> },
    { header: 'Status', cell: (tax) => (tax.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Archived</Badge>) },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (tax) =>
        canEdit && (
          <div className="flex justify-end gap-1">
            {!tax.isDefault && tax.isActive && (
              <Button size="sm" variant="ghost" onClick={() => makeDefault(tax)}>
                Make default
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setForm({ open: true, tax })}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setArchiveTarget({
                  name: tax.code,
                  isActive: tax.isActive,
                  run: () => catalogSettingsService.setTaxActive(tax.id, !tax.isActive),
                })
              }
            >
              {tax.isActive ? 'Archive' : 'Restore'}
            </Button>
          </div>
        ),
    },
  ]

  return (
    <SectionCard
      flush
      title="Tax Rules"
      description="FBR sales tax rates. New products get the default rule."
      action={
        canEdit && (
          <Button size="sm" leftIcon={<Plus className="size-3.5" aria-hidden="true" />} onClick={() => setForm({ open: true, tax: null })}>
            Add Tax Rule
          </Button>
        )
      }
    >
      <DataTable
        caption="Tax rules"
        columns={columns}
        rows={taxes}
        getRowId={(tax) => tax.id}
        emptyState={<EmptyState icon={Percent} title="No tax rules yet" message="Add your standard sales tax rate." />}
      />
      <TaxFormModal open={form.open} tax={form.tax} onClose={() => setForm({ open: false, tax: null })} onSaved={onChanged} />
      <ArchiveDialog target={archiveTarget} onClose={() => setArchiveTarget(null)} onDone={onChanged} />
    </SectionCard>
  )
}
