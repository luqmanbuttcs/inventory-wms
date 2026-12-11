import { useForm } from 'react-hook-form'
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
import type { TaxRule } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { TAX_KIND_LABELS } from '../companyOptions'

/** Add or edit a tax rule, e.g. GST 18% (standard sales tax in Pakistan). */
const taxSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9-]{2,12}$/, 'Use 2–12 letters, numbers or hyphens, e.g. GST-18.')
      .transform((value) => value.toUpperCase()),
    name: z.string().trim().min(2, 'Name is required.').max(40, 'Keep the name under 40 characters.'),
    kind: z.enum(['sales_tax', 'further_tax', 'exempt']),
    rate: z.coerce
      .number<string | number>({ error: 'Enter a rate.' })
      .min(0, 'The rate cannot be negative.')
      .max(100, 'The rate can be at most 100%.'),
    description: z.string().trim().max(160, 'Keep it under 160 characters.'),
  })
  .refine((values) => values.kind !== 'exempt' || values.rate === 0, { path: ['rate'], message: 'An exempt rule has a 0% rate.' })
type TaxInputValues = z.input<typeof taxSchema>
type TaxValues = z.output<typeof taxSchema>

interface TaxFormModalProps {
  open: boolean
  tax: TaxRule | null
  onClose: () => void
  onSaved: () => void
}

export function TaxFormModal(props: TaxFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.tax ? `Edit ${props.tax.code}` : 'Add Tax Rule'}>
      <TaxForm {...props} />
    </Modal>
  )
}

function TaxForm({ tax, onClose, onSaved }: Omit<TaxFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaxInputValues, unknown, TaxValues>({
    resolver: zodResolver(taxSchema),
    defaultValues: tax ?? { code: '', name: '', kind: 'sales_tax', rate: 18, description: '' },
  })

  async function onSubmit(values: TaxValues) {
    try {
      await catalogSettingsService.saveTax(values, tax?.id)
      toast.success(tax ? `${values.code} updated.` : `${values.code} added.`)
      onSaved()
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CODE_TAKEN') setError('code', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Code" htmlFor="tax-code" required error={errors.code?.message}>
          <TextInput id="tax-code" mono placeholder="GST-18" hasError={!!errors.code} {...register('code')} />
        </FormField>
        <FormField label="Name" htmlFor="tax-name" required error={errors.name?.message}>
          <TextInput id="tax-name" placeholder="General Sales Tax" hasError={!!errors.name} {...register('name')} />
        </FormField>
        <FormField label="Type" htmlFor="tax-kind" required>
          <SelectInput id="tax-kind" options={toOptions(TAX_KIND_LABELS)} {...register('kind')} />
        </FormField>
        <FormField label="Rate (%)" htmlFor="tax-rate" required error={errors.rate?.message}>
          <TextInput id="tax-rate" type="number" step="0.01" min={0} max={100} hasError={!!errors.rate} {...register('rate')} />
        </FormField>
      </div>
      <FormField
        label="Description"
        htmlFor="tax-description"
        hint="e.g. which products or customers it applies to."
        error={errors.description?.message}
      >
        <TextInput id="tax-description" hasError={!!errors.description} {...register('description')} />
      </FormField>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {tax ? 'Save Changes' : 'Add Tax Rule'}
        </Button>
      </div>
    </form>
  )
}
