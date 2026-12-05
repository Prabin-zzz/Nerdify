'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Trash2 } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import RatingScale from '@/components/review/RatingScale'
import SpoilerWrapper from '@/components/post/SpoilerWrapper'
import { useAuth } from '@/context/AuthContext'
import { formatRelativeTime } from '@/utils/formatDate'
import { formatCount } from '@/utils/formatNumber'
import type { ReviewItem } from '@/types/review'
import { cn } from '@/utils/cn'

interface ReviewCardProps {
  review: ReviewItem
  onDeleted?: (id: string) => void
  hideMediaHeader?: boolean
}

export default function ReviewCard({
  review,
  onDeleted,
  hideMediaHeader = false,
}: ReviewCardProps) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(review.isLiked)
  const [likeCount, setLikeCount] = useState(review.likeCount)
  const [deleting, setDeleting] = useState(false)

  const isOwner = user?._id === review.author._id

  async function handleToggleLike() {
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikeCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)))

    try {
      const res = await fetch(`/api/reviews/${review._id}/like`, { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setLiked(data.liked)
        setLikeCount(data.likeCount)
      }
    } catch {
      setLiked(!nextLiked)
      setLikeCount(review.likeCount)
    }
  }

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/reviews/${review._id}`, { method: 'DELETE' })
      if (res.ok) {
        onDeleted?.(review._id)
      }
    } finally {
      setDeleting(false)
    }
  }

  const posterUrl = review.tmdbPosterPath
    ? `https://image.tmdb.org/t/p/w185${review.tmdbPosterPath}`
    : null

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-colors hover:border-border-hover">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/profile/${review.author.username}`}
          className="flex items-center gap-3 group"
        >
          <Avatar
            src={review.author.avatarUrl}
            name={review.author.displayName}
            size="md"
          />
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors">
                {review.author.displayName}
              </p>
              <Badge variant="primary">Review</Badge>
            </div>
            <p className="text-xs text-foreground-muted">
              @{review.author.username} · {formatRelativeTime(review.createdAt)}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <RatingScale value={review.rating} readonly size="sm" />
          {isOwner && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete review"
              className="rounded-lg p-1.5 text-foreground-muted transition-colors hover:bg-surface-hover hover:text-error"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Media Banner */}
      {!hideMediaHeader && (
        <Link
          href={`/${review.tmdbType}/${review.tmdbId}`}
          className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-2.5 transition-colors hover:border-primary/40"
        >
          {posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={posterUrl}
              alt={review.tmdbTitle}
              className="h-14 w-10 shrink-0 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-md bg-surface text-[10px] text-foreground-muted">
              N/A
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {review.tmdbTitle}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-foreground-muted">
              {review.tmdbType === 'movie' ? 'Movie' : 'TV Series'}
            </p>
          </div>
        </Link>
      )}

      {/* Review Body */}
      <div className="mt-3">
        <SpoilerWrapper isSpoiler={review.isSpoiler}>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {review.body}
          </p>
        </SpoilerWrapper>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex items-center gap-5 border-t border-border/60 pt-3">
        <button
          type="button"
          onClick={handleToggleLike}
          className={cn(
            'inline-flex items-center gap-1.5 text-xs font-medium transition-colors',
            liked
              ? 'text-accent'
              : 'text-foreground-secondary hover:text-accent'
          )}
        >
          <Heart size={16} className={liked ? 'fill-accent' : ''} />
          <span>{formatCount(likeCount)}</span>
        </button>

        <Link
          href={`/review/${review._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-accent"
        >
          <MessageCircle size={16} />
          <span>{formatCount(review.commentCount)}</span>
        </Link>
      </div>
    </article>
  )
}
