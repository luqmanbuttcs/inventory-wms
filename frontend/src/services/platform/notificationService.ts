import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, saveStore } from '@/mocks/platformStore'
import type { PlatformNotification } from '@/types/platform'
import { http } from '../api/httpClient'

/** Notifications for platform staff (bell icon in the top bar). */
export const notificationService = {
  /** GET /platform/notifications */
  async list(): Promise<PlatformNotification[]> {
    if (!USE_MOCK_API) return http.get('/platform/notifications')

    await simulateNetworkDelay(250)
    return [...getPlatformStore().notifications]
  },

  /** POST /platform/notifications/:id/read */
  async markRead(notificationId: string): Promise<void> {
    if (!USE_MOCK_API) return http.post(`/platform/notifications/${notificationId}/read`)

    const notification = getPlatformStore().notifications.find((item) => item.id === notificationId)
    if (notification) notification.isRead = true
    saveStore()
  },

  /** POST /platform/notifications/read-all */
  async markAllRead(): Promise<void> {
    if (!USE_MOCK_API) return http.post('/platform/notifications/read-all')

    await simulateNetworkDelay(200)
    for (const notification of getPlatformStore().notifications) notification.isRead = true
    saveStore()
  },
}
