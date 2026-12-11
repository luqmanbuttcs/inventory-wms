/** One choice in a drop-down list. */
export interface SelectOption {
  value: string
  label: string
}

/** A notification shown under the bell icon (every portal uses the same shape). */
export interface AppNotification {
  id: string
  title: string
  message: string
  /** ISO date-time. */
  createdAt: string
  isRead: boolean
  /** App path to open when the notification is clicked. */
  link: string
}

/** What a portal's notification service must offer (used by NotificationsMenu and NotificationsPage). */
export interface NotificationSource {
  list(): Promise<AppNotification[]>
  markRead(notificationId: string): Promise<void>
  markAllRead(): Promise<void>
}

/** One hit in a portal's top-bar search. `kind` picks the icon. */
export interface SearchResult<Kind extends string = string> {
  kind: Kind
  id: string
  title: string
  subtitle: string
  link: string
}
