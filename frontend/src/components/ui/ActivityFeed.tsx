import { Activity, type LucideIcon } from 'lucide-react'
import { formatRelativeTime } from '@/utils/format'

/**
 * A list of "who did what, when". Each portal passes an icon per event kind:
 *
 *   <ActivityFeed events={events} icons={{ company: Building2, billing: CreditCard }} />
 */
export interface FeedEvent {
  id: string
  kind: string
  message: string
  actor: string
  /** ISO date-time. */
  createdAt: string
}

interface ActivityFeedProps {
  events: FeedEvent[]
  icons: Record<string, LucideIcon>
  emptyText?: string
}

export function ActivityFeed({ events, icons, emptyText = 'No activity yet.' }: ActivityFeedProps) {
  if (events.length === 0) return <p className="py-6 text-center text-body-sm text-on-surface-variant">{emptyText}</p>

  return (
    <ol className="flex flex-col">
      {events.map((event) => {
        const Icon = icons[event.kind] ?? Activity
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
