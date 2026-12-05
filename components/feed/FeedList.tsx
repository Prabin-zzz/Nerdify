'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import PostComposer from '@/components/post/PostComposer'
import PostCard from '@/components/post/PostCard'
import ReviewCard from '@/components/review/ReviewCard'
import type { FeedItem } from '@/types/review'

interface FeedListProps {
  initialItems: FeedItem[]
  showComposer?: boolean
  emptyTitle?: string
  emptySubtitle?: string
}

export default function FeedList({
  initialItems,
  showComposer = false,
  emptyTitle = 'Nothing here yet',
  emptySubtitle = 'Follow other film fans or create your first post.',
}: FeedListProps) {
  const router = useRouter()
  const [items, setItems] = useState<FeedItem[]>(initialItems)

  return (
    <div className="space-y-4">
      {showComposer && (
        <PostComposer
          onCreated={(newPost) => {
            setItems((prev) => [newPost, ...prev])
            router.refresh()
          }}
        />
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
          <p className="mt-1 text-xs text-foreground-muted">{emptySubtitle}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) =>
            item.kind === 'post' ? (
              <PostCard
                key={`post-${item._id}`}
                post={item}
                onDeleted={(id) =>
                  setItems((prev) => prev.filter((x) => !(x.kind === 'post' && x._id === id)))
                }
              />
            ) : (
              <ReviewCard
                key={`review-${item._id}`}
                review={item}
                onDeleted={(id) =>
                  setItems((prev) => prev.filter((x) => !(x.kind === 'review' && x._id === id)))
                }
              />
            )
          )}
        </div>
      )}
    </div>
  )
}
