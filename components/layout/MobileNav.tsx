'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Compass, Search, Bell, User } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import { cn } from '@/utils/cn'

export default function MobileNav() {
  const pathname = usePathname()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()

  const items = [
    { href: '/feed', label: 'Home', icon: Home },
    { href: '/explore', label: 'Explore', icon: Compass },
    { href: '/search', label: 'Discover', icon: Search },
    { href: '/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
    ...(user ? [{ href: `/profile/${user.username}`, label: 'Profile', icon: User }] : []),
  ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-surface/95 px-2 py-2 backdrop-blur-md md:hidden">
      {items.map(({ href, label, icon: Icon, badge }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'relative flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-medium transition-colors',
              active ? 'text-accent' : 'text-foreground-muted hover:text-foreground'
            )}
          >
            <div className="relative">
              <Icon size={19} strokeWidth={active ? 2.4 : 2} />
              {badge !== undefined && badge > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-foreground ring-1 ring-accent/40">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </div>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
