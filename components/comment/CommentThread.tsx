'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, Reply, AlertTriangle } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import SpoilerWrapper from '@/components/post/SpoilerWrapper'
import { formatRelativeTime } from '@/utils/formatDate'
import { formatCount } from '@/utils/formatNumber'
import type { CommentItem } from '@/types/comment'
import { cn } from '@/utils/cn'

interface CommentThreadProps {
  targetId: string
  targetType: 'post' | 'review'
  initialComments: CommentItem[]
}

function SingleComment({
  comment,
  onReply,
  isReply = false,
}: {
  comment: CommentItem
  onReply?: (parentId: string, username: string) => void
  isReply?: boolean
}) {
  const [liked, setLiked] = useState(comment.isLiked)
  const [likeCount, setLikeCount] = useState(comment.likeCount)

  async function toggleLike() {
    const next = !liked
    setLiked(next)
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)))

    try {
      const res = await fetch(`/api/comments/${comment._id}/like`, { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setLiked(data.liked)
        setLikeCount(data.likeCount)
      }
    } catch {
      setLiked(!next)
      setLikeCount(comment.likeCount)
    }
  }

  return (
    <div className={cn('space-y-2', isReply && 'ml-8 border-l border-border pl-4')}>
      <div className="rounded-xl border border-border/70 bg-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/profile/${comment.author.username}`}
            className="flex items-center gap-2 group"
          >
            <Avatar
              src={comment.author.avatarUrl}
              name={comment.author.displayName}
              size="sm"
            />
            <span className="text-xs font-semibold text-foreground group-hover:text-primary-hover">
              {comment.author.displayName}
            </span>
            <span className="text-[11px] text-foreground-muted">
              @{comment.author.username} · {formatRelativeTime(comment.createdAt)}
            </span>
          </Link>
        </div>

        <div className="mt-2">
          <SpoilerWrapper isSpoiler={comment.isSpoiler}>
            <p className="whitespace-pre-wrap text-sm text-foreground">
              {comment.body}
            </p>
          </SpoilerWrapper>
        </div>

        <div className="mt-2.5 flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLike}
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium transition-colors',
              liked ? 'text-accent' : 'text-foreground-muted hover:text-accent'
            )}
          >
            <Heart size={13} className={liked ? 'fill-accent' : ''} />
            <span>{formatCount(likeCount)}</span>
          </button>

          {!isReply && onReply && (
            <button
              type="button"
              onClick={() => onReply(comment._id, comment.author.username)}
              className="inline-flex items-center gap-1 text-xs font-medium text-foreground-muted transition-colors hover:text-accent"
            >
              <Reply size={13} />
              Reply
            </button>
          )}
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-2">
          {comment.replies.map((reply) => (
            <SingleComment key={reply._id} comment={reply} isReply />
          ))}
        </div>
      )}
    </div>
  )
}

export default function CommentThread({
  targetId,
  targetType,
  initialComments,
}: CommentThreadProps) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments)
  const [body, setBody] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim() || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          targetType,
          parentId: replyTo?.id ?? null,
          body: body.trim(),
          isSpoiler,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not post comment')
        return
      }
      setComments(data.comments)
      setBody('')
      setIsSpoiler(false)
      setReplyTo(null)
    } catch {
      setError('Network error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-border bg-surface p-4"
      >
        {replyTo && (
          <div className="flex items-center justify-between rounded-lg bg-surface-elevated px-3 py-1.5 text-xs text-foreground-secondary">
            <span>
              Replying to <strong className="text-foreground">@{replyTo.username}</strong>
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="text-foreground-muted hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        )}

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={replyTo ? `Reply to @${replyTo.username}…` : 'Add a comment…'}
          rows={2}
          maxLength={1000}
          className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-foreground-muted focus:outline-none"
        />

        {error && <p className="text-xs text-error">{error}</p>}

        <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
          <button
            type="button"
            onClick={() => setIsSpoiler((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              isSpoiler
                ? 'bg-amber-500/15 text-amber-400'
                : 'text-foreground-secondary hover:bg-surface-hover hover:text-foreground'
            }`}
          >
            <AlertTriangle size={13} />
            Spoiler
          </button>

          <Button type="submit" size="sm" disabled={!body.trim() || submitting}>
            {submitting ? 'Sending…' : replyTo ? 'Reply' : 'Comment'}
          </Button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="py-6 text-center text-xs text-foreground-muted">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <SingleComment
              key={c._id}
              comment={c}
              onReply={(id, username) => setReplyTo({ id, username })}
            />
          ))}
        </div>
      )}
    </div>
  )
}
