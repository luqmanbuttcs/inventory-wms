import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { SectionCard } from '@/components/ui/SectionCard'
import type { CatalogSettings } from '@/types/workspace'
import { calculateLine, formatMoney } from '@/utils/pricing'
import { baseFactor, baseUnitOf } from '@/utils/units'
import { PRICING_MODE_LABELS, ROUNDING_LABELS } from '../companyOptions'

/**
 * "What happens to a real product with these settings?"
 * Uses the same unit and pricing helpers that products, orders and invoices will use,
 * so what you see here is exactly how later documents calculate.
 */
export function SampleProductCard({ settings }: { settings: CatalogSettings }) {
  const { general } = settings
  const activeUnits = settings.units.filter((unit) => unit.isActive)
  const activeTaxes = settings.taxes.filter((tax) => tax.isActive)
  const defaultUnit = activeUnits.find((unit) => unit.code === 'CTN') ?? activeUnits[0]
  const defaultTax = activeTaxes.find((tax) => tax.isDefault) ?? activeTaxes[0]

  const [unitId, setUnitId] = useState(defaultUnit?.id ?? '')
  const [quantity, setQuantity] = useState('2')
  const [price, setPrice] = useState('520')
  const [taxId, setTaxId] = useState(defaultTax?.id ?? '')

  const unit = activeUnits.find((item) => item.id === unitId) ?? defaultUnit
  const tax = activeTaxes.find((item) => item.id === taxId) ?? defaultTax
  if (!unit) return null

  const baseUnit = baseUnitOf(unit, settings.units) ?? unit
  const factor = baseFactor(unit, settings.units) ?? 1
  const quantityNumber = Math.max(Number(quantity) || 0, 0)
  const priceNumber = Math.max(Number(price) || 0, 0)
  const baseQuantity = quantityNumber * factor
  const line = calculateLine({
    unitPrice: priceNumber,
    quantity: baseQuantity,
    taxRatePercent: tax?.rate ?? 0,
    pricingMode: general.pricingMode,
    rounding: general.rounding,
  })
  const money = (amount: number) => formatMoney(amount, general.currency, general.rounding)

  return (
    <SectionCard
      title="Sample Product"
      description="Tapal Danedar 190 g – try your settings on it."
      action={<Calculator className="size-5 text-on-surface-variant" aria-hidden="true" />}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Quantity" htmlFor="sample-qty">
            <TextInput id="sample-qty" type="number" min={0} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </FormField>
          <FormField label="Unit" htmlFor="sample-unit">
            <SelectInput
              id="sample-unit"
              value={unit.id}
              onChange={(event) => setUnitId(event.target.value)}
              options={activeUnits.map((item) => ({ value: item.id, label: item.code }))}
            />
          </FormField>
          <FormField label={`Price per ${baseUnit.code}`} htmlFor="sample-price">
            <TextInput
              id="sample-price"
              type="number"
              min={0}
              step="any"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </FormField>
          <FormField label="Tax rule" htmlFor="sample-tax">
            <SelectInput
              id="sample-tax"
              value={tax?.id ?? ''}
              onChange={(event) => setTaxId(event.target.value)}
              options={activeTaxes.map((item) => ({ value: item.id, label: `${item.code} (${item.rate}%)` }))}
            />
          </FormField>
        </div>

        <div className="flex flex-col gap-1 rounded-md bg-surface-low p-3 text-body-sm" aria-live="polite">
          <p className="text-label-md text-on-surface-variant">Unit conversion</p>
          <p className="font-mono">
            {quantityNumber.toLocaleString('en-PK')} {unit.code} = {baseQuantity.toLocaleString('en-PK')} {baseUnit.code}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-y-1.5 text-body-md" aria-live="polite">
          <dt className="text-on-surface-variant">Before tax</dt>
          <dd className="text-right font-mono">{money(line.net)}</dd>
          <dt className="text-on-surface-variant">{tax ? `${tax.code} (${tax.rate}%)` : 'Tax'}</dt>
          <dd className="text-right font-mono">{money(line.tax)}</dd>
          <dt className="border-t border-outline-variant pt-1.5 font-semibold">Customer pays</dt>
          <dd className="border-t border-outline-variant pt-1.5 text-right font-mono font-semibold">{money(line.gross)}</dd>
        </dl>

        <p className="text-body-sm text-on-surface-variant">
          Prices are <strong className="text-on-surface">{PRICING_MODE_LABELS[general.pricingMode].toLowerCase()}</strong>
          {general.pricingMode === 'inclusive' ? ', so the tax is taken out of the price.' : ', so the tax is added on top.'} Rounding:{' '}
          {ROUNDING_LABELS[general.rounding].split(' (')[0].toLowerCase()}.
        </p>
      </div>
    </SectionCard>
  )
}
