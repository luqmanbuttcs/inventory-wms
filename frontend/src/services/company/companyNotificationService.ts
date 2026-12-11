import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { requireWorkspace } from '@/mocks/workspaceStore'
import type { AppNotification, NotificationSource } from '@/types/common'
import { http } from '../api/httpClient'

/** Notifications for the signed-in company user (bell icon in the company top bar). */
export const companyNotificationService: NotificationSource = {
  /** GET /company/notifications */
  async list(): Promise<AppNotification[]> {
    if (!USE_MOCK_API) return http.get('/company/notifications')

    await simulateNetworkDelay(250)
    return [...requireWorkspace().workspace.notifications]
  },

  /** POST /company/notifications/:id/read */
  async markRead(notificationId: string): Promise<void> {
    if (!USE_MOCK_API) return http.post(`/company/notifications/${notificationId}/read`)

    const { workspace, save } = requireWorkspace()
    const notification = workspace.notifications.find((item) => item.id === notificationId)
    if (notification) notification.isRead = true
    save()
  },

  /** POST /company/notifications/read-all */
  async markAllRead(): Promise<void> {
    if (!USE_MOCK_API) return http.post('/company/notifications/read-all')

    await simulateNetworkDelay(200)
    const { workspace, save } = requireWorkspace()
    for (const notification of workspace.notifications) notification.isRead = true
    save()
  },
}
