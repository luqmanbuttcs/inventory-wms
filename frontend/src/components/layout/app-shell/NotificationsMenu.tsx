import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bell } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { useDismiss } from '@/hooks/useDismiss'
import type { AppNotification, NotificationSource } from '@/types/common'
import { cn } from '@/utils/cn'
import { formatRelativeTime } from '@/utils/format'

/**
 * Bell icon with an unread counter and a drop-down list of the latest notifications.
 * Each portal passes its own notification service and "View all" page:
 *
 *   <NotificationsMenu source={notificationService} viewAllPath={PATHS.superAdminNotifications} />
 */
interface NotificationsMenuProps {
  source: NotificationSource
  viewAllPath: string
}

export function NotificationsMenu({ source, viewAllPath }: NotificationsMenuProps) {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setIsOpen(false), [])
  useDismiss(menuRef, isOpen, close)

  const loadNotifications = useCallback(() => source.list(), [source])
  const { data: notifications = [], reload } = useAsync(loadNotifications)
  const unreadCount = notifications.filter((item) => !item.isRead).length

  async function openNotification(notification: AppNotification) {
    setIsOpen(false)
    await source.markRead(notification.id)
    reload()
    navigate(notification.link)
  }

  async function markAllRead() {
    await source.markAllRead()
    reload()
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((open) => !open)
          reload()
        }}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={unreadCount ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        className="relative rounded-md p-2 text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] leading-4 font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-outline-variant bg-surface shadow-lg">
          <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
            <p className="text-title-md text-on-surface">Notifications</p>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead} className="text-label-md text-primary hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && <li className="px-4 py-6 text-center text-body-sm text-on-surface-variant">You're all caught up.</li>}
            {notifications.slice(0, 6).map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => openNotification(notification)}
                  className={cn(
                    'flex w-full gap-3 border-b border-outline-variant px-4 py-3 text-left last:border-b-0 hover:bg-surface-low',
                    !notification.isRead && 'bg-surface-container/60',
                  )}
                >
                  <span
                    className={cn('mt-1.5 size-2 shrink-0 rounded-full', notification.isRead ? 'bg-transparent' : 'bg-primary')}
                    aria-hidden="true"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-label-lg text-on-surface">
                      {notification.title}
                      {!notification.isRead && <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{notification.message}</span>
                    <span className="text-label-sm text-on-surface-variant">{formatRelativeTime(notification.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link
            to={viewAllPath}
            onClick={() => setIsOpen(false)}
            className="block border-t border-outline-variant px-4 py-3 text-center text-label-lg text-primary hover:bg-surface-low"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
