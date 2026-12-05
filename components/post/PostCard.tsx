'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Trash2, Film } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import SpoilerWrapper from '@/components/post/SpoilerWrapper'
import { useAuth } from '@/context/AuthContext'
import { formatRelativeTime } from '@/utils/formatDate'
import { formatCount } from '@/utils/formatNumber'
import type { PostItem } from '@/types/post'
import { cn } from '@/utils/cn'

interface PostCardProps {
  post: PostItem
  onDeleted?: (id: string) => void
}

export default function PostCard({ post, onDeleted }: PostCardProps) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(post.isLiked)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [deleting, setDeleting] = useState(false)

  const isOwner = user?._id === post.author._id

  async function handleToggleLike() {
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikeCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)))

    try {
      const res = await fetch(`/api/posts/${post._id}/like`, { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setLiked(data.liked)
        setLikeCount(data.likeCount)
      }
    } catch {
      // Revert on failure
      setLiked(!nextLiked)
      setLikeCount(post.likeCount)
    }
  }

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/posts/${post._id}`, { method: 'DELETE' })
      if (res.ok) {
        onDeleted?.(post._id)
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-colors hover:border-border-hover">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/profile/${post.author.username}`}
          className="flex items-center gap-3 group"
        >
          <Avatar
            src={post.author.avatarUrl}
            name={post.author.displayName}
            size="md"
          />
          <div>
            <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors">
              {post.author.displayName}
            </p>
            <p className="text-xs text-foreground-muted">
              @{post.author.username} · {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </Link>

        {isOwner && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Delete post"
            className="rounded-lg p-1.5 text-foreground-muted transition-colors hover:bg-surface-hover hover:text-error"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Tagged movie/TV pill */}
      {post.tmdbId && post.tmdbType && post.tmdbTitle && (
        <div className="mt-3">
          <Link
            href={`/${post.tmdbType}/${post.tmdbId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/50 bg-deep-emerald/60 px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:border-accent/50 hover:bg-deep-emerald"
          >
            <Film size={12} />
            <span>{post.tmdbTitle}</span>
            <span className="text-[10px] uppercase opacity-75">{post.tmdbType}</span>
          </Link>
        </div>
      )}

      {/* Body & Media */}
      <div className="mt-3 space-y-3">
        <SpoilerWrapper isSpoiler={post.isSpoiler}>
          {post.body && (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {post.body}
            </p>
          )}

          {post.mediaUrls.length > 0 && (
            <div
              className={cn(
                'mt-3 grid gap-2',
                post.mediaUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
              )}
            >
              {post.mediaUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="overflow-hidden rounded-xl border border-border bg-surface-elevated"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt="Post attachment"
                    className="max-h-96 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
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
          href={`/post/${post._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-accent"
        >
          <MessageCircle size={16} />
          <span>{formatCount(post.commentCount)}</span>
        </Link>
      </div>
    </article>
  )
}
