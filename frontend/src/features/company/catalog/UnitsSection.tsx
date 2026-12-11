import { useState } from 'react'
import { Plus, Ruler } from 'lucide-react'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { UnitOfMeasure } from '@/types/workspace'
import { baseFactor, baseUnitOf } from '@/utils/units'
import { UNIT_KIND_LABELS } from '../companyOptions'
import { ArchiveDialog, type ArchiveTarget } from './ArchiveDialog'
import { UnitFormModal } from './UnitFormModal'

/** Units of measure with their conversions (1 CTN = 24 PCS). Products and orders pick from these. */
interface UnitsSectionProps {
  units: UnitOfMeasure[]
  canEdit: boolean
  onChanged: () => void
}

export function UnitsSection({ units, canEdit, onChanged }: UnitsSectionProps) {
  const [form, setForm] = useState<{ open: boolean; unit: UnitOfMeasure | null }>({ open: false, unit: null })
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null)

  function conversionText(unit: UnitOfMeasure): string {
    if (unit.referenceUnitId === null) return 'Base unit'
    const reference = units.find((item) => item.id === unit.referenceUnitId)
    const base = baseUnitOf(unit, units)
    let text = `1 ${unit.code} = ${unit.factor} ${reference?.code ?? '?'}`
    if (base && reference && base.id !== reference.id) text += ` (${(baseFactor(unit, units) ?? 0).toLocaleString('en-PK')} ${base.code})`
    return text
  }

  const columns: Column<UnitOfMeasure>[] = [
    {
      header: 'Unit',
      cell: (unit) => (
        <div className="flex flex-col">
          <span className="font-mono text-label-lg">{unit.code}</span>
          <span className="text-body-sm text-on-surface-variant">{unit.name}</span>
        </div>
      ),
    },
    { header: 'Measures', cell: (unit) => UNIT_KIND_LABELS[unit.kind] },
    { header: 'Conversion', cell: (unit) => <span className="font-mono text-body-sm">{conversionText(unit)}</span> },
    { header: 'Decimals', cell: (unit) => unit.decimals, className: 'text-right' },
    { header: 'Status', cell: (unit) => (unit.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Archived</Badge>) },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (unit) =>
        canEdit && (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => setForm({ open: true, unit })}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setArchiveTarget({
                  name: unit.code,
                  isActive: unit.isActive,
                  run: () => catalogSettingsService.setUnitActive(unit.id, !unit.isActive),
                })
              }
            >
              {unit.isActive ? 'Archive' : 'Restore'}
            </Button>
          </div>
        ),
    },
  ]

  return (
    <SectionCard
      flush
      title="Units of Measure"
      description="How products are counted, bought and sold. Each unit converts to a base unit."
      action={
        canEdit && (
          <Button size="sm" leftIcon={<Plus className="size-3.5" aria-hidden="true" />} onClick={() => setForm({ open: true, unit: null })}>
            Add Unit
          </Button>
        )
      }
    >
      <DataTable
        caption="Units of measure"
        columns={columns}
        rows={units}
        getRowId={(unit) => unit.id}
        emptyState={<EmptyState icon={Ruler} title="No units yet" message="Add a base unit such as PCS first." />}
      />
      <UnitFormModal
        open={form.open}
        unit={form.unit}
        units={units}
        onClose={() => setForm({ open: false, unit: null })}
        onSaved={onChanged}
      />
      <ArchiveDialog target={archiveTarget} onClose={() => setArchiveTarget(null)} onDone={onChanged} />
    </SectionCard>
  )
}
