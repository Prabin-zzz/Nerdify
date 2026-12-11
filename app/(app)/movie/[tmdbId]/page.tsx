import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Calendar, Clock } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { getTmdbDetails, getTmdbImageUrl, isTmdbConfigured } from '@/lib/tmdb'
import { getCommunityRatingStats, getReviewsByTmdb } from '@/lib/data/reviews'
import Badge from '@/components/ui/Badge'
import RatingScale from '@/components/review/RatingScale'
import MediaReviewsSection from '@/components/movie/MediaReviewsSection'

export const metadata: Metadata = {
  title: 'Movie Details',
}

async function MovieCommunityScore({ tmdbId }: { tmdbId: number }) {
  const stats = await getCommunityRatingStats(tmdbId, 'movie')

  return (
    <div className="rounded-xl border border-border bg-surface-elevated/70 p-3.5">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
        Nerdify Community Score
      </p>
      {stats.averageRating !== null ? (
        <div className="flex flex-wrap items-center gap-3">
          <RatingScale value={Math.round(stats.averageRating)} readonly />
          <span className="text-xs text-foreground-secondary">
            {stats.averageRating}/10 average from {stats.totalReviews}{' '}
            {stats.totalReviews === 1 ? 'review' : 'reviews'}
          </span>
        </div>
      ) : (
        <p className="text-xs text-foreground-secondary">
          No community ratings yet — be the first to rate it below.
        </p>
      )}
    </div>
  )
}

async function MovieReviewsStream({
  tmdbId,
  tmdbTitle,
  tmdbPosterPath,
}: {
  tmdbId: number
  tmdbTitle: string
  tmdbPosterPath: string | null
}) {
  const session = await requireAuth()
  const reviews = await getReviewsByTmdb(tmdbId, 'movie', session.userId)

  return (
    <MediaReviewsSection
      tmdbId={tmdbId}
      tmdbType="movie"
      tmdbTitle={tmdbTitle}
      tmdbPosterPath={tmdbPosterPath}
      initialReviews={reviews}
    />
  )
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ tmdbId: string }>
}) {
  const { tmdbId } = await params
  const id = Number(tmdbId)
  if (!Number.isInteger(id) || id <= 0) notFound()

  const detailsOutcome = await getTmdbDetails('movie', id)
    .then((data) => ({ data, error: false }))
    .catch(() => ({ data: null, error: true }))
  const details = detailsOutcome.data
  const tmdbFailed = detailsOutcome.error

  if (!details) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href="/explore"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-foreground-secondary hover:text-foreground"
        >
          <ArrowLeft size={14} /> Back to Explore
        </Link>
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            {tmdbFailed
              ? "Couldn't reach TMDB. Try again in a moment."
              : isTmdbConfigured()
                ? 'Movie not found on TMDB.'
                : 'TMDB is not configured yet.'}
          </p>
          {!tmdbFailed && !isTmdbConfigured() && (
            <p className="mt-1 text-xs text-foreground-muted">
              Add TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY to .env.local to load movie metadata.
            </p>
          )}
        </div>
      </div>
    )
  }

  const posterUrl = getTmdbImageUrl(details.posterPath, 'w500')
  const backdropUrl = getTmdbImageUrl(details.backdropPath, 'w1280')

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:py-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} /> Back
      </Link>

      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface">
        {backdropUrl && (
          <div className="relative h-48 w-full overflow-hidden sm:h-64">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={backdropUrl}
              alt=""
              className="h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/60 to-transparent" />
          </div>
        )}

        <div className={`relative flex flex-col gap-6 p-6 sm:flex-row ${backdropUrl ? '-mt-24' : ''}`}>
          {posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={posterUrl}
              alt={details.title}
              className="w-36 shrink-0 self-start rounded-2xl border border-border object-cover shadow-2xl sm:w-44"
            />
          ) : (
            <div className="flex h-64 w-44 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-xs text-foreground-muted">
              No Poster
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Movie</Badge>
              {details.genres.map((g) => (
                <Badge key={g.id}>{g.name}</Badge>
              ))}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {details.title}
            </h1>

            {details.tagline && (
              <p className="text-sm italic text-foreground-secondary">
                &ldquo;{details.tagline}&rdquo;
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-foreground-muted">
              {details.releaseDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} />
                  {details.releaseDate.slice(0, 4)}
                </span>
              )}
              {details.runtime && (
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} />
                  {details.runtime} min
                </span>
              )}
            </div>

            {/* Nerdify Community Rating (never TMDB rating) */}
            <Suspense
              fallback={
                <div className="h-16 animate-pulse rounded-xl border border-border bg-surface-elevated/70" />
              }
            >
              <MovieCommunityScore tmdbId={details.id} />
            </Suspense>

            {details.overview && (
              <p className="text-sm leading-relaxed text-foreground-secondary">
                {details.overview}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Cast */}
      {details.cast.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
            Top Cast
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {details.cast.slice(0, 8).map((c) => {
              const profileUrl = getTmdbImageUrl(c.profilePath, 'w185')
              return (
                <div
                  key={c.id}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-surface p-2.5"
                >
                  {profileUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profileUrl}
                      alt={c.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-foreground-muted">
                      {c.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {c.name}
                    </p>
                    <p className="truncate text-[11px] text-foreground-muted">
                      {c.character}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Community Reviews */}
      <Suspense
        fallback={
          <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <MovieReviewsStream
          tmdbId={details.id}
          tmdbTitle={details.title}
          tmdbPosterPath={details.posterPath}
        />
      </Suspense>
    </div>
  )
}
