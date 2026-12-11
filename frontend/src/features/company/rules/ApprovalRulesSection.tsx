import { useFormContext, useWatch } from 'react-hook-form'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { TextInput } from '@/components/form/TextInput'
import { SectionCard } from '@/components/ui/SectionCard'
import { formatCurrency } from '@/utils/format'
import type { RulesFormInput, RulesFormValues } from './businessRulesSchema'

/** Who approves what: purchase order limits, stock adjustments, discounts and transfers. */
export function ApprovalRulesSection() {
  const { register, control, formState } = useFormContext<RulesFormInput, unknown, RulesFormValues>()
  const approvals = useWatch({ control, name: 'approvals' })
  const errors = formState.errors.approvals
  const officerLimit = Number(approvals?.purchaseOfficerLimit) || 0
  const managerLimit = Number(approvals?.warehouseManagerLimit) || 0

  return (
    <SectionCard title="Approval Limits" description="Amounts in rupees. Anything above a limit goes to the next level.">
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Purchase Officer can approve POs up to (Rs)"
            htmlFor="appr-po"
            required
            error={errors?.purchaseOfficerLimit?.message}
          >
            <TextInput
              id="appr-po"
              type="number"
              min={0}
              step={1000}
              hasError={!!errors?.purchaseOfficerLimit}
              {...register('approvals.purchaseOfficerLimit')}
            />
          </FormField>
          <FormField
            label="Warehouse Manager can approve POs up to (Rs)"
            htmlFor="appr-wm"
            required
            error={errors?.warehouseManagerLimit?.message}
          >
            <TextInput
              id="appr-wm"
              type="number"
              min={0}
              step={1000}
              hasError={!!errors?.warehouseManagerLimit}
              {...register('approvals.warehouseManagerLimit')}
            />
          </FormField>
        </div>

        {/* The approval ladder in plain words, updated as the limits change. */}
        <ol
          className="flex flex-col gap-1 rounded-md bg-surface-low p-3 text-body-sm"
          aria-label="Purchase order approval ladder"
          aria-live="polite"
        >
          <li>
            <strong>Up to {formatCurrency(officerLimit)}</strong>: Purchase Officer
          </li>
          <li>
            <strong>
              {formatCurrency(officerLimit + 1)} – {formatCurrency(managerLimit)}
            </strong>
            : Warehouse Manager
          </li>
          <li>
            <strong>Above {formatCurrency(managerLimit)}</strong>: Company Admin
          </li>
        </ol>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Auto-approve stock adjustments below (Rs)"
            htmlFor="appr-adj"
            hint="Bigger write-offs need a manager's approval."
            error={errors?.adjustmentAutoApproveLimit?.message}
          >
            <TextInput
              id="appr-adj"
              type="number"
              min={0}
              step={500}
              hasError={!!errors?.adjustmentAutoApproveLimit}
              {...register('approvals.adjustmentAutoApproveLimit')}
            />
          </FormField>
          <FormField
            label="Sales discounts above (%) need approval"
            htmlFor="appr-disc"
            error={errors?.salesDiscountApprovalPercent?.message}
          >
            <TextInput
              id="appr-disc"
              type="number"
              min={0}
              max={100}
              hasError={!!errors?.salesDiscountApprovalPercent}
              {...register('approvals.salesDiscountApprovalPercent')}
            />
          </FormField>
        </div>
        <Checkbox
          label="Stock transfers between warehouses need the receiving manager's approval"
          {...register('approvals.requireTransferApproval')}
        />
      </div>
    </SectionCard>
  )
}
