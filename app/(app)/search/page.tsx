import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Search as SearchIcon } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { searchUsers } from '@/lib/data/users'
import { getTmdbTrending, isTmdbConfigured, searchTmdbMulti } from '@/lib/tmdb'
import MediaCard from '@/components/movie/MediaCard'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Discover',
}

async function safe<T>(
  promise: Promise<T>,
  fallback: T
): Promise<{ data: T; error: boolean }> {
  try {
    return { data: await promise, error: false }
  } catch {
    return { data: fallback, error: true }
  }
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await requireAuth()
  const { q = '' } = await searchParams
  const query = q.trim()
  const tmdbReady = isTmdbConfigured()

  const [mediaOutcome, userResults, trendingOutcome] = query
    ? await Promise.all([
        safe(searchTmdbMulti(query), []),
        searchUsers(query),
        Promise.resolve({ data: [], error: false }),
      ])
    : await Promise.all([
        Promise.resolve({ data: [], error: false }),
        Promise.resolve([]),
        safe(getTmdbTrending(), []),
      ])

  const mediaResults = mediaOutcome.data
  const trending = trendingOutcome.data
  const tmdbFailed = mediaOutcome.error || trendingOutcome.error

  return (
    <>
      {/* Search Form */}
      <form action="/search" method="GET" className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search movies, TV shows, or @usernames…"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
        </div>
        <Button type="submit" size="lg" className="h-11">
          Search
        </Button>
      </form>

      {query ? (
        <div className="space-y-8">
          {/* Users */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
              People ({userResults.length})
            </h2>
            {userResults.length === 0 ? (
              <p className="text-xs text-foreground-muted">
                No matching users found.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {userResults.map((u) => (
                  <Link
                    key={u._id}
                    href={`/profile/${u.username}`}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 transition-colors hover:border-primary/40 hover:bg-surface-hover"
                  >
                    <Avatar src={u.avatarUrl} name={u.displayName} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {u.displayName}
                      </p>
                      <p className="truncate text-xs text-foreground-muted">
                        @{u.username}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Movies & TV */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
              Movies & TV ({mediaResults.length})
            </h2>
            {!tmdbReady ? (
              <div className="rounded-2xl border border-border bg-surface p-5 text-xs text-foreground-muted">
                TMDB API credentials are not configured in <code className="text-foreground">.env.local</code>.
              </div>
            ) : tmdbFailed ? (
              <div className="rounded-2xl border border-border bg-surface p-5 text-xs text-foreground-secondary">
                Couldn&apos;t reach TMDB. Try again in a moment.
              </div>
            ) : mediaResults.length === 0 ? (
              <p className="text-xs text-foreground-muted">
                No movies or TV shows matched &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {mediaResults.map((item) => (
                  <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
            Trending Movies & TV
          </h2>
          {!tmdbReady ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-xs text-foreground-muted">
              Add your TMDB API key or Read Access Token to <code className="text-foreground">.env.local</code> to browse trending titles.
            </div>
          ) : tmdbFailed ? (
            <div className="rounded-2xl border border-border bg-surface p-6 text-xs text-foreground-secondary">
              Couldn&apos;t reach TMDB. Try again in a moment.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {trending.map((item) => (
                <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  )
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Discover
        </h1>
        <p className="text-xs text-foreground-muted">
          Find movies, TV shows, and fellow enthusiasts
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-11 animate-pulse rounded-xl border border-border bg-surface" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[2/3] animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          </div>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
