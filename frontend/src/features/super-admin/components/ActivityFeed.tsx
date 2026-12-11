import { Building2, CreditCard, Repeat, ShieldCheck, UserCog, type LucideIcon } from 'lucide-react'
import type { ActivityEvent } from '@/types/platform'
import { formatRelativeTime } from '@/utils/format'

const KIND_ICONS: Record<ActivityEvent['kind'], LucideIcon> = {
  company: Building2,
  billing: CreditCard,
  subscription: Repeat,
  user: UserCog,
  security: ShieldCheck,
}

/** A list of "who did what, when". Used on the dashboard and the Company Details page. */
export function ActivityFeed({ events, emptyText = 'No activity yet.' }: { events: ActivityEvent[]; emptyText?: string }) {
  if (events.length === 0) return <p className="py-6 text-center text-body-sm text-on-surface-variant">{emptyText}</p>

  return (
    <ol className="flex flex-col">
      {events.map((event) => {
        const Icon = KIND_ICONS[event.kind]
        return (
          <li key={event.id} className="flex gap-3 border-b border-outline-variant py-3 last:border-b-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-body-sm text-on-surface">{event.message}</p>
              <p className="text-label-sm text-on-surface-variant">
                <time dateTime={event.createdAt}>{formatRelativeTime(event.createdAt)}</time> · {event.actor}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
