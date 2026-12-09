import { Suspense } from 'react'
import type { Metadata } from 'next'
import { requireAuth } from '@/lib/auth'
import { getNotificationsForUser } from '@/lib/data/notifications'
import NotificationList from '@/components/notifications/NotificationList'

export const metadata: Metadata = {
  title: 'Notifications',
}

async function NotificationsContent() {
  const session = await requireAuth()
  const notifications = await getNotificationsForUser(session.userId)
  return <NotificationList initialItems={notifications} />
}

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <Suspense
        fallback={
          <div className="space-y-3">
            <div className="h-8 w-40 animate-pulse rounded-lg bg-surface" />
            <div className="h-52 animate-pulse rounded-2xl border border-border bg-surface" />
          </div>
        }
      >
        <NotificationsContent />
      </Suspense>
    </div>
  )
}
