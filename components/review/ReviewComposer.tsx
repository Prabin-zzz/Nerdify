'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '@/components/ui/Button'
import RatingScale from '@/components/review/RatingScale'
import type { ReviewItem } from '@/types/review'

interface ReviewComposerProps {
  tmdbId: number
  tmdbType: 'movie' | 'tv'
  tmdbTitle: string
  tmdbPosterPath: string | null
  onCreated?: (review: ReviewItem) => void
}

export default function ReviewComposer({
  tmdbId,
  tmdbType,
  tmdbTitle,
  tmdbPosterPath,
  onCreated,
}: ReviewComposerProps) {
  const [rating, setRating] = useState(7)
  const [body, setBody] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim() || submitting) return

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tmdbId,
          tmdbType,
          tmdbTitle,
          tmdbPosterPath,
          rating,
          body: body.trim(),
          isSpoiler,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        const detailMsg = data.details
          ? Object.values(data.details as Record<string, string[]>).flat()[0]
          : null
        setError(detailMsg ?? data.error ?? 'Could not submit review')
        return
      }
      if (!data.review) {
        setError('Unexpected server response. Please refresh and check.')
        return
      }
      setBody('')
      setIsSpoiler(false)
      setRating(7)
      onCreated?.(data.review)
    } catch {
      setError('Network error while submitting review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Write a Nerdify Review
          </h3>
          <p className="text-xs text-foreground-muted">
            Your score contributes to Nerdify&apos;s community rating
          </p>
        </div>

        <RatingScale value={rating} onChange={setRating} />
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={`What did you honestly think of ${tmdbTitle}?`}
        rows={4}
        maxLength={5000}
        className="w-full resize-none rounded-xl border border-border bg-surface-elevated p-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
      />

      {error && <p className="text-xs text-error">{error}</p>}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsSpoiler((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            isSpoiler
              ? 'bg-amber-500/15 text-amber-400'
              : 'text-foreground-secondary hover:bg-surface-hover hover:text-foreground'
          }`}
        >
          <AlertTriangle size={14} />
          Contains spoilers
        </button>

        <Button type="submit" size="sm" disabled={!body.trim() || submitting}>
          {submitting ? 'Publishing…' : 'Publish Review'}
        </Button>
      </div>
    </form>
  )
}
