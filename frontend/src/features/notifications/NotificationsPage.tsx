import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { Bell, CheckCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import type { AppNotification, NotificationSource } from '@/types/common'
import { cn } from '@/utils/cn'
import { formatDateTime } from '@/utils/format'

/**
 * Every notification for the signed-in user (the bell icon shows only the latest).
 * Shared by all portals: each passes its own notification service and home breadcrumb.
 */
interface NotificationsPageProps {
  source: NotificationSource
  homeCrumb: { label: string; to: string }
}

export function NotificationsPage({ source, homeCrumb }: NotificationsPageProps) {
  const navigate = useNavigate()
  const loadNotifications = useCallback(() => source.list(), [source])
  const { data: notifications, error, reload } = useAsync(loadNotifications)
  const unreadCount = notifications?.filter((item) => !item.isRead).length ?? 0

  async function open(notification: AppNotification) {
    await source.markRead(notification.id)
    navigate(notification.link)
  }

  async function markAllRead() {
    await source.markAllRead()
    reload()
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[homeCrumb, { label: 'Notifications' }]}
        title="Notifications"
        description={unreadCount ? `${unreadCount} unread` : 'You are all caught up.'}
        actions={
          unreadCount > 0 && (
            <Button variant="secondary" leftIcon={<CheckCheck className="size-4" aria-hidden="true" />} onClick={markAllRead}>
              Mark all as read
            </Button>
          )
        }
      />
      <Card padding="none">
        {error && <ErrorState message={error} onRetry={reload} />}
        {!notifications && !error && <LoadingState />}
        {notifications?.length === 0 && <EmptyState icon={Bell} title="No notifications" />}
        {notifications && notifications.length > 0 && (
          <ul className="divide-y divide-outline-variant">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => open(notification)}
                  className={cn('flex w-full gap-3 px-5 py-4 text-left hover:bg-surface-low', !notification.isRead && 'bg-surface-container/60')}
                >
                  <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', notification.isRead ? 'bg-transparent' : 'bg-primary')} aria-hidden="true" />
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="text-label-lg text-on-surface">
                      {notification.title}
                      {!notification.isRead && <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{notification.message}</span>
                  </span>
                  <span className="text-label-sm whitespace-nowrap text-on-surface-variant">{formatDateTime(notification.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
