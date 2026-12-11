import { useFormContext, useWatch } from 'react-hook-form'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { SectionCard } from '@/components/ui/SectionCard'
import type { CostingMethod } from '@/types/workspace'
import { cn } from '@/utils/cn'
import { toOptions } from '@/utils/options'
import { COSTING_METHODS, NEGATIVE_STOCK_LABELS } from '../companyOptions'
import type { RulesFormInput, RulesFormValues } from './businessRulesSchema'

/** Costing method, negative stock policy and reorder defaults. */
export function InventoryRulesSection() {
  const { register, control, formState } = useFormContext<RulesFormInput, unknown, RulesFormValues>()
  const costingMethod = useWatch({ control, name: 'inventory.costingMethod' })
  const errors = formState.errors.inventory

  return (
    <SectionCard title="Costing & Stock Rules" description="How stock is valued and what happens when stock runs short.">
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-2 text-label-md">Costing method</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {(Object.keys(COSTING_METHODS) as CostingMethod[]).map((method) => (
              <label
                key={method}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors',
                  costingMethod === method ? 'border-primary bg-surface-container' : 'border-outline-variant hover:bg-surface-low',
                )}
              >
                <input type="radio" value={method} className="mt-1 accent-primary" {...register('inventory.costingMethod')} />
                <span className="flex flex-col gap-1">
                  <span className="text-label-lg">{COSTING_METHODS[method].label}</span>
                  <span className="text-body-sm text-on-surface-variant">{COSTING_METHODS[method].description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <FormField label="Negative stock" htmlFor="rule-negative" hint="What happens when an order needs more than is in stock.">
          <SelectInput id="rule-negative" options={toOptions(NEGATIVE_STOCK_LABELS)} {...register('inventory.negativeStockPolicy')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="Safety stock (%)"
            htmlFor="rule-safety"
            hint="Extra stock above expected demand."
            error={errors?.safetyStockPercent?.message}
          >
            <TextInput
              id="rule-safety"
              type="number"
              min={0}
              max={100}
              hasError={!!errors?.safetyStockPercent}
              {...register('inventory.safetyStockPercent')}
            />
          </FormField>
          <FormField
            label="Default lead time (days)"
            htmlFor="rule-lead"
            hint="Used when a supplier has none."
            error={errors?.defaultLeadTimeDays?.message}
          >
            <TextInput
              id="rule-lead"
              type="number"
              min={1}
              hasError={!!errors?.defaultLeadTimeDays}
              {...register('inventory.defaultLeadTimeDays')}
            />
          </FormField>
          <FormField
            label="Reorder review (days)"
            htmlFor="rule-review"
            hint="How often reorder suggestions refresh."
            error={errors?.reorderReviewDays?.message}
          >
            <TextInput
              id="rule-review"
              type="number"
              min={1}
              hasError={!!errors?.reorderReviewDays}
              {...register('inventory.reorderReviewDays')}
            />
          </FormField>
        </div>
      </div>
    </SectionCard>
  )
}
