import type { Metadata } from 'next'
import Link from 'next/link'
import { Compass } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { getFollowingFeed } from '@/lib/data/posts'
import FeedList from '@/components/feed/FeedList'

export const metadata: Metadata = {
  title: 'Following',
}

export default async function FeedPage() {
  const session = await requireAuth()
  const items = await getFollowingFeed(session.userId)

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Following
          </h1>
          <p className="text-xs text-foreground-muted">
            Posts and reviews from people you follow
          </p>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-border-hover hover:text-foreground"
        >
          <Compass size={14} />
          Explore
        </Link>
      </div>

      <FeedList
        initialItems={items}
        showComposer
        emptyTitle="Your Following feed is quiet"
        emptySubtitle="Share a take above, or head to Explore and Discover to find other film enthusiasts."
      />
    </div>
  )
}
