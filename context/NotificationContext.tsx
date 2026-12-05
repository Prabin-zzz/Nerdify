'use client'

import { createContext, useContext, useState } from 'react'

interface NotificationContextValue {
  unreadCount: number
  setUnreadCount: (count: number) => void
  markAllRead: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

export function NotificationProvider({
  initialUnreadCount,
  children,
}: {
  initialUnreadCount: number
  children: React.ReactNode
}) {
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount)

  async function markAllRead() {
    setUnreadCount(0)
    await fetch('/api/notifications', { method: 'PATCH' })
  }

  return (
    <NotificationContext.Provider value={{ unreadCount, setUnreadCount, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return ctx
}
