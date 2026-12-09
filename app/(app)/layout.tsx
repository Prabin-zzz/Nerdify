import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { requireAuth, deleteSession } from '@/lib/auth'
import { getUserById } from '@/lib/data/users'
import { getUnreadNotificationCount } from '@/lib/data/notifications'
import Link from 'next/link'
import { AuthProvider } from '@/context/AuthContext'
import { NotificationProvider } from '@/context/NotificationContext'
import Sidebar from '@/components/layout/Sidebar'
import MobileNav from '@/components/layout/MobileNav'
import Logo from '@/components/ui/Logo'

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()
  const [user, unreadCount] = await Promise.all([
    getUserById(session.userId),
    getUnreadNotificationCount(session.userId),
  ])

  if (!user) {
    await deleteSession()
    redirect('/login')
  }

  return (
    <AuthProvider user={user}>
      <NotificationProvider initialUnreadCount={unreadCount}>
        <div className="flex min-h-screen flex-col bg-background md:flex-row">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur-md md:hidden">
            <Link href="/feed">
              <Logo size="sm" />
            </Link>
          </header>
          <Sidebar />
          <main className="w-full flex-1 pb-20 md:ml-64 md:pb-8">{children}</main>
          <MobileNav />
        </div>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-foreground-muted">
          Loading Nerdify…
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  )
}
