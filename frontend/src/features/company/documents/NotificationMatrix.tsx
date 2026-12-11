import { useFormContext, useWatch } from 'react-hook-form'
import { SectionCard } from '@/components/ui/SectionCard'
import { NOTIFICATION_EVENTS } from '../companyOptions'
import type { DocumentSettingsInput, DocumentSettingsValues } from './documentSettingsSchema'

/** Which events send an email, an in-app notification or an SMS. */
const CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'inApp', label: 'In-app' },
  { key: 'sms', label: 'SMS' },
] as const

export function NotificationMatrix() {
  const { register, control } = useFormContext<DocumentSettingsInput, unknown, DocumentSettingsValues>()
  const rules = useWatch({ control, name: 'notifications' }) ?? []

  return (
    <SectionCard
      flush
      title="Notification Preferences"
      description="Sent to staff whose role covers the event (e.g. PO approvals go to approvers)."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-body-sm">
          <caption className="sr-only">Notification channels per event</caption>
          <thead className="bg-surface-low text-label-md text-on-surface-variant">
            <tr>
              <th scope="col" className="px-4 py-2">
                Event
              </th>
              {CHANNELS.map((channel) => (
                <th key={channel.key} scope="col" className="w-24 px-4 py-2 text-center">
                  {channel.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rules.map((rule, index) => {
              const event = NOTIFICATION_EVENTS[rule.event ?? 'low_stock']
              return (
                <tr key={rule.event} className="border-t border-outline-variant">
                  <th scope="row" className="px-4 py-3 font-normal">
                    <span className="block text-label-lg">{event.label}</span>
                    <span className="text-on-surface-variant">{event.description}</span>
                  </th>
                  {CHANNELS.map((channel) => (
                    <td key={channel.key} className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${event.label}: ${channel.label}`}
                        className="size-4 cursor-pointer accent-primary"
                        {...register(`notifications.${index}.${channel.key}`)}
                      />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}
