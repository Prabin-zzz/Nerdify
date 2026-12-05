'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Compass, Search, Bell, LogOut, Film } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/utils/cn'

const navItems = [
  { href: '/feed', label: 'Following', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/search', label: 'Discover', icon: Search },
  { href: '/notifications', label: 'Notifications', icon: Bell },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface md:flex">
      {/* Logo */}
      <Link
        href="/feed"
        className="flex items-center gap-2.5 border-b border-border px-6 py-5 transition-opacity hover:opacity-90"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/50 bg-deep-emerald text-accent shadow-[0_0_12px_rgba(101,214,138,0.14)]">
          <Film size={18} />
        </div>
        <span className="text-lg font-bold tracking-tight text-foreground">
          Nerdify
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          const showBadge = href === '/notifications' && unreadCount > 0

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'border border-primary/50 bg-deep-emerald/85 text-accent shadow-[0_0_14px_rgba(23,107,69,0.28)]'
                  : 'text-foreground-secondary hover:bg-surface-hover hover:text-foreground'
              )}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                {label}
              </span>

              {showBadge && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-foreground ring-1 ring-accent/40">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User + logout */}
      <div className="border-t border-border p-3">
        {user && (
          <Link
            href={`/profile/${user.username}`}
            className="mb-1.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-surface-hover"
          >
            <Avatar src={user.avatarUrl} name={user.displayName} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-foreground-muted">
                @{user.username}
              </p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <LogOut size={18} strokeWidth={2} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
