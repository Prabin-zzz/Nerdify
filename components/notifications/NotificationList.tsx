'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, UserPlus, CheckCheck } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { useNotifications } from '@/context/NotificationContext'
import { formatRelativeTime } from '@/utils/formatDate'
import type { NotificationItem } from '@/types/notification'
import { cn } from '@/utils/cn'

function getCopyAndHref(n: NotificationItem): { text: string; href: string } {
  switch (n.type) {
    case 'follow':
      return {
        text: 'started following you',
        href: `/profile/${n.actor.username}`,
      }
    case 'like_post':
      return {
        text: 'liked your post',
        href: `/post/${n.targetId}`,
      }
    case 'like_review':
      return {
        text: 'liked your review',
        href: `/review/${n.targetId}`,
      }
    case 'like_comment':
      return {
        text: 'liked your comment',
        href: n.targetType === 'review' ? `/review/${n.targetId}` : `/post/${n.targetId}`,
      }
    case 'comment':
      return {
        text: `commented on your ${n.targetType}`,
        href: n.targetType === 'review' ? `/review/${n.targetId}` : `/post/${n.targetId}`,
      }
    case 'reply':
      return {
        text: 'replied to your comment',
        href: n.targetType === 'review' ? `/review/${n.targetId}` : `/post/${n.targetId}`,
      }
  }
}

function NotificationIcon({ type }: { type: NotificationItem['type'] }) {
  if (type === 'follow') return <UserPlus size={15} className="text-accent" />
  if (type.startsWith('like')) return <Heart size={15} className="text-accent" />
  return <MessageCircle size={15} className="text-silver" />
}

export default function NotificationList({
  initialItems,
}: {
  initialItems: NotificationItem[]
}) {
  const [items, setItems] = useState(initialItems)
  const { setUnreadCount, markAllRead } = useNotifications()

  useEffect(() => {
    setUnreadCount(initialItems.filter((i) => !i.isRead).length)
  }, [initialItems, setUnreadCount])

  const hasUnread = items.some((i) => !i.isRead)

  async function handleMarkAllRead() {
    setItems((prev) => prev.map((i) => ({ ...i, isRead: true })))
    await markAllRead()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        {hasUnread && (
          <Button type="button" variant="secondary" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck size={15} />
            Mark all read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">All caught up</p>
          <p className="mt-1 text-xs text-foreground-muted">
            Likes, comments, replies, and new followers will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {items.map((item) => {
            const { text, href } = getCopyAndHref(item)
            return (
              <Link
                key={item._id}
                href={href}
                className={cn(
                  'flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-hover',
                  !item.isRead && 'bg-primary/5'
                )}
              >
                <NotificationIcon type={item.type} />
                <Avatar
                  src={item.actor.avatarUrl}
                  name={item.actor.displayName}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">{item.actor.displayName}</span>{' '}
                    <span className="text-foreground-secondary">{text}</span>
                  </p>
                  <p className="text-xs text-foreground-muted">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                {!item.isRead && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgba(101,214,138,0.6)]" />
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
