'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ReviewComposer from '@/components/review/ReviewComposer'
import ReviewCard from '@/components/review/ReviewCard'
import type { ReviewItem } from '@/types/review'

interface MediaReviewsSectionProps {
  tmdbId: number
  tmdbType: 'movie' | 'tv'
  tmdbTitle: string
  tmdbPosterPath: string | null
  initialReviews: ReviewItem[]
}

export default function MediaReviewsSection({
  tmdbId,
  tmdbType,
  tmdbTitle,
  tmdbPosterPath,
  initialReviews,
}: MediaReviewsSectionProps) {
  const router = useRouter()
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews)

  return (
    <div className="space-y-6">
      <ReviewComposer
        tmdbId={tmdbId}
        tmdbType={tmdbType}
        tmdbTitle={tmdbTitle}
        tmdbPosterPath={tmdbPosterPath}
        onCreated={(newReview) => {
          setReviews((prev) => [newReview, ...prev])
          router.refresh()
        }}
      />

      <div className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">
          Community Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <p className="text-sm text-foreground-secondary">
              No reviews yet. Be the first to share an honest rating.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              hideMediaHeader
              onDeleted={(id) => {
                setReviews((prev) => prev.filter((r) => r._id !== id))
                router.refresh()
              }}
            />
          ))
        )}
      </div>
    </div>
  )
}
