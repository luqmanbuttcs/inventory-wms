import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { UnitOfMeasure } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { allowedReferenceUnits, baseFactor, baseUnitOf } from '@/utils/units'
import { UNIT_KIND_LABELS } from '../companyOptions'

/**
 * Add or edit a unit of measure. A unit is either a base unit (e.g. PCS)
 * or defined in another unit of the same kind: "1 CTN = 24 PCS".
 */
const unitSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{1,6}$/, 'Use 1–6 letters, e.g. CTN.')
    .transform((value) => value.toUpperCase()),
  name: z.string().trim().min(2, 'Name is required.').max(30, 'Keep the name under 30 characters.'),
  kind: z.enum(['count', 'weight', 'volume', 'length']),
  referenceUnitId: z.string(),
  factor: z.coerce
    .number<string | number>({ error: 'Enter a number.' })
    .positive('Must be greater than zero.')
    .max(1_000_000, 'That is too large.'),
  decimals: z.coerce.number<string | number>().int().min(0).max(4),
})
type UnitInputValues = z.input<typeof unitSchema>
type UnitValues = z.output<typeof unitSchema>

interface UnitFormModalProps {
  open: boolean
  unit: UnitOfMeasure | null
  units: UnitOfMeasure[]
  onClose: () => void
  onSaved: () => void
}

export function UnitFormModal(props: UnitFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.unit ? `Edit ${props.unit.code}` : 'Add Unit of Measure'}>
      <UnitForm {...props} />
    </Modal>
  )
}

function UnitForm({ unit, units, onClose, onSaved }: Omit<UnitFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UnitInputValues, unknown, UnitValues>({
    resolver: zodResolver(unitSchema),
    defaultValues: unit
      ? { ...unit, referenceUnitId: unit.referenceUnitId ?? '' }
      : { code: '', name: '', kind: 'count', referenceUnitId: 'uom-pcs', factor: 12, decimals: 0 },
  })

  const values = useWatch({ control })
  const kind = values.kind ?? 'count'
  const referenceOptions = allowedReferenceUnits(unit, kind, units)
  const reference = units.find((item) => item.id === values.referenceUnitId)
  const factor = Number(values.factor)
  const code = (values.code ?? '').toUpperCase() || 'unit'

  // "1 PLT = 40 CTN = 960 PCS"
  let preview = `${code} is a base unit: other ${kind} units are defined in it.`
  if (reference && factor > 0) {
    const base = baseUnitOf(reference, units)
    const referenceFactor = baseFactor(reference, units) ?? 1
    preview = `1 ${code} = ${factor} ${reference.code}`
    if (base && base.id !== reference.id) preview += ` = ${(factor * referenceFactor).toLocaleString('en-PK')} ${base.code}`
  }

  async function onSubmit(formValues: UnitValues) {
    const isBase = formValues.referenceUnitId === ''
    try {
      await catalogSettingsService.saveUnit(
        { ...formValues, referenceUnitId: isBase ? null : formValues.referenceUnitId, factor: isBase ? 1 : formValues.factor },
        unit?.id,
      )
      toast.success(unit ? `${formValues.code} updated.` : `${formValues.code} added.`)
      onSaved()
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CODE_TAKEN') setError('code', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Code" htmlFor="unit-code" required error={errors.code?.message}>
          <TextInput id="unit-code" mono maxLength={6} placeholder="CTN" hasError={!!errors.code} {...register('code')} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Name" htmlFor="unit-name" required error={errors.name?.message}>
            <TextInput id="unit-name" placeholder="Carton" hasError={!!errors.name} {...register('name')} />
          </FormField>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Measures" htmlFor="unit-kind" hint={unit ? "Can't change once created." : undefined}>
          <SelectInput id="unit-kind" disabled={!!unit} options={toOptions(UNIT_KIND_LABELS)} {...register('kind')} />
        </FormField>
        <FormField label="Decimal places allowed" htmlFor="unit-decimals" hint="0 = whole units only.">
          <SelectInput
            id="unit-decimals"
            options={[0, 1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))}
            {...register('decimals')}
          />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Defined in" htmlFor="unit-reference">
          <SelectInput
            id="unit-reference"
            options={[
              { value: '', label: 'Nothing (this is a base unit)' },
              ...referenceOptions.map((item) => ({ value: item.id, label: `${item.code} – ${item.name}` })),
            ]}
            {...register('referenceUnitId')}
          />
        </FormField>
        {values.referenceUnitId !== '' && (
          <FormField
            label={`How many ${reference?.code ?? 'units'} in one ${code}?`}
            htmlFor="unit-factor"
            required
            error={errors.factor?.message}
          >
            <TextInput id="unit-factor" type="number" step="any" min={0} hasError={!!errors.factor} {...register('factor')} />
          </FormField>
        )}
      </div>
      <p className="rounded-md bg-surface-low px-3 py-2 text-body-sm" aria-live="polite">
        <span className="font-semibold">Conversion: </span>
        {preview}
      </p>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {unit ? 'Save Changes' : 'Add Unit'}
        </Button>
      </div>
    </form>
  )
}
