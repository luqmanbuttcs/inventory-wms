import { useFormContext } from 'react-hook-form'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { SectionCard } from '@/components/ui/SectionCard'
import { toOptions } from '@/utils/options'
import { LOW_STOCK_TRIGGER_LABELS } from '../companyOptions'
import type { DocumentSettingsInput, DocumentSettingsValues } from './documentSettingsSchema'

/** When stock alerts fire, and how often reminders are sent. */
export function AlertsSection() {
  const { register, formState } = useFormContext<DocumentSettingsInput, unknown, DocumentSettingsValues>()
  const { alerts, reminders } = formState.errors

  return (
    <SectionCard title="Alert Rules & Reminders">
      <div className="flex flex-col gap-4">
        <FormField label="Low stock alert" htmlFor="al-low">
          <SelectInput id="al-low" options={toOptions(LOW_STOCK_TRIGGER_LABELS)} {...register('alerts.lowStockTrigger')} />
        </FormField>
        <FormField label="Warn about expiry (days before)" htmlFor="al-expiry" error={alerts?.expiryWarningDays?.message}>
          <TextInput
            id="al-expiry"
            type="number"
            min={1}
            max={365}
            hasError={!!alerts?.expiryWarningDays}
            {...register('alerts.expiryWarningDays')}
          />
        </FormField>
        <Checkbox label="Move expired batches to quarantine automatically" {...register('alerts.autoQuarantineExpired')} />
        <div className="grid gap-4 border-t border-outline-variant pt-4 sm:grid-cols-3">
          <FormField
            label="Overdue supplier: remind every (hours)"
            htmlFor="rm-supplier"
            error={reminders?.supplierOverdueEveryHours?.message}
          >
            <TextInput
              id="rm-supplier"
              type="number"
              min={1}
              hasError={!!reminders?.supplierOverdueEveryHours}
              {...register('reminders.supplierOverdueEveryHours')}
            />
          </FormField>
          <FormField label="Customer payment: days before due" htmlFor="rm-customer" error={reminders?.customerPaymentDaysBefore?.message}>
            <TextInput
              id="rm-customer"
              type="number"
              min={0}
              hasError={!!reminders?.customerPaymentDaysBefore}
              {...register('reminders.customerPaymentDaysBefore')}
            />
          </FormField>
          <FormField label="Daily digest time (PKT)" htmlFor="rm-digest" error={reminders?.dailyDigestTime?.message}>
            <TextInput id="rm-digest" type="time" hasError={!!reminders?.dailyDigestTime} {...register('reminders.dailyDigestTime')} />
          </FormField>
        </div>
      </div>
    </SectionCard>
  )
}
