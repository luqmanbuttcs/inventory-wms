import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/components/form/FormField'
import { TextInput } from '@/components/form/TextInput'
import { TextArea } from '@/components/form/TextArea'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { planService } from '@/services/platform/planService'
import type { SubscriptionPlan } from '@/types/billing'
import { PLAN_FEATURES } from '../platformOptions'
import { planFormSchema, type PlanFormInput, type PlanFormValues } from './planSchema'

/**
 * Create a new plan (plan = null) or edit an existing one.
 * Limits left empty mean "unlimited".
 */
interface PlanFormModalProps {
  open: boolean
  plan: SubscriptionPlan | null
  onClose: () => void
  onSaved: () => void
}

const EMPTY_PLAN: PlanFormInput = {
  name: '',
  description: '',
  monthlyPrice: 0,
  annualPrice: 0,
  maxWarehouses: 1,
  maxBranches: 1,
  maxStaffUsers: 5,
  maxProducts: 1000,
  storageGb: 10,
  trialDays: 14,
  features: ['barcode_scanning'],
}

function toFormValues(plan: SubscriptionPlan): PlanFormInput {
  return {
    name: plan.name,
    description: plan.description,
    monthlyPrice: plan.monthlyPrice,
    annualPrice: plan.annualPrice,
    // null (unlimited) shows as an empty box
    maxWarehouses: plan.maxWarehouses ?? '',
    maxBranches: plan.maxBranches ?? '',
    maxStaffUsers: plan.maxStaffUsers ?? '',
    maxProducts: plan.maxProducts ?? '',
    storageGb: plan.storageGb,
    trialDays: plan.trialDays,
    features: [...plan.features],
  }
}

export function PlanFormModal({ open, plan, onClose, onSaved }: PlanFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={plan ? `Edit ${plan.name} Plan` : 'Create Plan'} size="lg" description="Prices are in PKR, before 16% sales tax.">
      {/* Rendered only while open, so the form starts fresh each time. */}
      <PlanForm plan={plan} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

function PlanForm({ plan, onClose, onSaved }: Omit<PlanFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormInput, unknown, PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: plan ? toFormValues(plan) : EMPTY_PLAN,
  })

  async function onSubmit(values: PlanFormValues) {
    try {
      if (plan) await planService.update(plan.id, values)
      else await planService.create(values)
      toast.success(`Plan "${values.name}" has been ${plan ? 'updated' : 'created'}.`)
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const limitFields = [
    { name: 'maxWarehouses', label: 'Warehouses' },
    { name: 'maxBranches', label: 'Branches' },
    { name: 'maxStaffUsers', label: 'Staff users' },
    { name: 'maxProducts', label: 'Products (SKUs)' },
  ] as const

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-2 text-title-md text-on-surface">Plan & pricing</legend>
        <FormField label="Plan name" htmlFor="plan-name" required error={errors.name?.message}>
          <TextInput id="plan-name" hasError={!!errors.name} {...register('name')} />
        </FormField>
        <FormField label="Free trial (days)" htmlFor="plan-trial" required error={errors.trialDays?.message}>
          <TextInput id="plan-trial" type="number" min={0} hasError={!!errors.trialDays} {...register('trialDays')} />
        </FormField>
        <FormField label="Description" htmlFor="plan-description" required error={errors.description?.message} className="md:col-span-2">
          <TextArea id="plan-description" rows={2} hasError={!!errors.description} {...register('description')} />
        </FormField>
        <FormField label="Monthly price (Rs)" htmlFor="plan-monthly" required error={errors.monthlyPrice?.message}>
          <TextInput id="plan-monthly" type="number" min={0} hasError={!!errors.monthlyPrice} {...register('monthlyPrice')} />
        </FormField>
        <FormField label="Annual price (Rs)" htmlFor="plan-annual" required error={errors.annualPrice?.message}>
          <TextInput id="plan-annual" type="number" min={0} hasError={!!errors.annualPrice} {...register('annualPrice')} />
        </FormField>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-1 text-title-md text-on-surface">Limits</legend>
        <p className="text-body-sm text-on-surface-variant md:col-span-3">Leave a limit empty for unlimited.</p>
        {limitFields.map((field) => (
          <FormField key={field.name} label={field.label} htmlFor={`plan-${field.name}`} error={errors[field.name]?.message}>
            <TextInput id={`plan-${field.name}`} type="number" min={1} placeholder="Unlimited" hasError={!!errors[field.name]} {...register(field.name)} />
          </FormField>
        ))}
        <FormField label="Storage (GB)" htmlFor="plan-storage" required error={errors.storageGb?.message}>
          <TextInput id="plan-storage" type="number" min={1} hasError={!!errors.storageGb} {...register('storageGb')} />
        </FormField>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-title-md text-on-surface">Features</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {PLAN_FEATURES.map((feature) => (
            <label key={feature.key} className="flex cursor-pointer items-center gap-2 text-body-md text-on-surface">
              <input type="checkbox" value={feature.key} className="size-4 accent-primary" {...register('features')} />
              {feature.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {plan ? 'Save Plan' : 'Create Plan'}
        </Button>
      </div>
    </form>
  )
}
