import type { Metadata } from 'next'
import { requireAuth } from '@/lib/auth'
import { getNotificationsForUser } from '@/lib/data/notifications'
import NotificationList from '@/components/notifications/NotificationList'

export const metadata: Metadata = {
  title: 'Notifications',
}

export default async function NotificationsPage() {
  const session = await requireAuth()
  const notifications = await getNotificationsForUser(session.userId)

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <NotificationList initialItems={notifications} />
    </div>
  )
}
