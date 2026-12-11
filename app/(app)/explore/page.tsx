import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { getExploreFeed } from '@/lib/data/posts'
import { getTmdbTrending, isTmdbConfigured } from '@/lib/tmdb'
import FeedList from '@/components/feed/FeedList'
import MediaCard from '@/components/movie/MediaCard'

export const metadata: Metadata = {
  title: 'Explore',
}

export default async function ExplorePage() {
  const session = await requireAuth()
  const [items, trendingOutcome] = await Promise.all([
    getExploreFeed(session.userId),
    getTmdbTrending()
      .then((data) => ({ data, error: false }))
      .catch(() => ({ data: [], error: true })),
  ])
  const trending = trendingOutcome.data
  const tmdbFailed = trendingOutcome.error

  const tmdbReady = isTmdbConfigured()

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Explore
          </h1>
          <p className="text-xs text-foreground-muted">
            Community takes, reviews, and trending titles
          </p>
        </div>

        <Link
          href="/search"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Search size={14} />
          Search Movies, TV & Users
        </Link>
      </div>

      {/* Trending Movies & TV from TMDB */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
            Trending This Week
          </h2>
          <Link
            href="/search"
            className="text-xs text-accent hover:underline"
          >
            Browse all
          </Link>
        </div>

        {!tmdbReady ? (
          <div className="rounded-2xl border border-border bg-surface p-5 text-xs text-foreground-muted">
            TMDB is not configured yet. Add <code className="text-foreground">TMDB_READ_ACCESS_TOKEN</code> or{' '}
            <code className="text-foreground">TMDB_API_KEY</code> to <code className="text-foreground">.env.local</code> to display trending movies and TV shows.
          </div>
        ) : tmdbFailed ? (
          <div className="rounded-2xl border border-border bg-surface p-5 text-xs text-foreground-secondary">
            Couldn&apos;t reach TMDB. Try again in a moment.
          </div>
        ) : trending.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-5 text-xs text-foreground-muted">
            Unable to load trending titles right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {trending.slice(0, 6).map((media) => (
              <MediaCard key={`${media.mediaType}-${media.id}`} item={media} />
            ))}
          </div>
        )}
      </section>

      {/* Community Explore Feed */}
      <section className="mx-auto max-w-2xl space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
          Recent Community Activity
        </h2>
        <FeedList
          initialItems={items}
          emptyTitle="No community posts yet"
          emptySubtitle="Be the first to post or write a review."
        />
      </section>
    </div>
  )
}
