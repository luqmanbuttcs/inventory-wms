import { useFormContext, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { Printer } from 'lucide-react'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { Button } from '@/components/ui/Button'
import { SectionCard } from '@/components/ui/SectionCard'
import { PATHS } from '@/routes/paths'
import type { BarcodeSettings } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { LABEL_SIZE_LABELS, SYMBOLOGY_LABELS } from '../companyOptions'
import { BarcodeLabel } from '../components/BarcodeLabel'
import type { DocumentSettingsInput, DocumentSettingsValues } from './documentSettingsSchema'
import { productLabelProps } from './sampleLabel'

/** Barcode format and label size for product labels, with a live preview and a test print. */
export function BarcodeSection() {
  const navigate = useNavigate()
  const { register, control } = useFormContext<DocumentSettingsInput, unknown, DocumentSettingsValues>()
  const barcode = useWatch({ control, name: 'barcode' }) as BarcodeSettings

  return (
    <SectionCard
      title="Barcode Labels"
      description="Product labels. Bin location labels always use Code 128 because their codes contain letters."
      action={
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<Printer className="size-3.5" aria-hidden="true" />}
          onClick={() => navigate(PATHS.companyTestLabel, { state: { barcode } })}
        >
          Print test label
        </Button>
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <FormField label="Barcode format" htmlFor="bc-symbology">
            <SelectInput id="bc-symbology" options={toOptions(SYMBOLOGY_LABELS)} {...register('barcode.symbology')} />
          </FormField>
          <FormField label="Default label size" htmlFor="bc-size">
            <SelectInput id="bc-size" options={toOptions(LABEL_SIZE_LABELS)} {...register('barcode.labelSize')} />
          </FormField>
          <Checkbox label="Print the product name" {...register('barcode.showProductName')} />
          <Checkbox label="Print the selling price" {...register('barcode.showPrice')} />
        </div>
        <div className="flex items-center justify-center overflow-hidden rounded-lg bg-surface-low p-4" aria-label="Label preview">
          {/* Large labels are scaled down to fit the preview box. */}
          <div className={barcode.labelSize === '100x150' ? 'origin-center scale-50' : undefined}>
            <BarcodeLabel {...productLabelProps(barcode)} />
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
