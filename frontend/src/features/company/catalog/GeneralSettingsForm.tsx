import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { Button } from '@/components/ui/Button'
import { SectionCard } from '@/components/ui/SectionCard'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { GeneralSettings } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { CURRENCY_LABELS, MONTH_OPTIONS, PRICING_MODE_LABELS, ROUNDING_LABELS } from '../companyOptions'

/** Currency, rounding, tax-inclusive/exclusive prices and fiscal year start. */
const generalSchema = z.object({
  currency: z.enum(['PKR', 'USD', 'AED']),
  rounding: z.enum(['two_decimals', 'whole', 'nearest_5']),
  pricingMode: z.enum(['exclusive', 'inclusive']),
  fiscalYearStartMonth: z.coerce.number<string | number>().int().min(1).max(12),
})

interface GeneralSettingsFormProps {
  general: GeneralSettings
  canEdit: boolean
  onSaved: () => void
}

export function GeneralSettingsForm({ general, canEdit, onSaved }: GeneralSettingsFormProps) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<z.input<typeof generalSchema>, unknown, z.output<typeof generalSchema>>({
    resolver: zodResolver(generalSchema),
    defaultValues: { ...general, fiscalYearStartMonth: String(general.fiscalYearStartMonth) },
  })

  async function onSubmit(values: z.output<typeof generalSchema>) {
    try {
      await catalogSettingsService.updateGeneral(values)
      toast.success('Currency and tax settings saved.')
      reset({ ...values, fiscalYearStartMonth: String(values.fiscalYearStartMonth) })
      onSaved()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <SectionCard title="Currency, Rounding & Pricing" description="Applied to every price, order and invoice.">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={!canEdit || isSubmitting} className="flex flex-col gap-4">
          <legend className="sr-only">Currency and pricing</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Base currency" htmlFor="gen-currency" hint="Stock values and reports use this currency.">
              <SelectInput id="gen-currency" options={toOptions(CURRENCY_LABELS)} {...register('currency')} />
            </FormField>
            <FormField label="Fiscal year starts in" htmlFor="gen-fiscal" hint="Pakistan's fiscal year starts in July.">
              <SelectInput id="gen-fiscal" options={MONTH_OPTIONS} {...register('fiscalYearStartMonth')} />
            </FormField>
            <FormField label="Rounding" htmlFor="gen-rounding">
              <SelectInput id="gen-rounding" options={toOptions(ROUNDING_LABELS)} {...register('rounding')} />
            </FormField>
            <FormField label="Selling prices are entered" htmlFor="gen-pricing" hint="Inclusive = the tax is already inside the price.">
              <SelectInput id="gen-pricing" options={toOptions(PRICING_MODE_LABELS)} {...register('pricingMode')} />
            </FormField>
          </div>
          {canEdit && (
            <div className="flex justify-end gap-3">
              <Button variant="secondary" disabled={!isDirty} onClick={() => reset()}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
                Save Settings
              </Button>
            </div>
          )}
        </fieldset>
      </form>
    </SectionCard>
  )
}
