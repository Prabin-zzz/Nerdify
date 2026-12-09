import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { getReviewById } from '@/lib/data/reviews'
import { getCommentsByTarget } from '@/lib/data/comments'
import ReviewCard from '@/components/review/ReviewCard'
import CommentThread from '@/components/comment/CommentThread'

export const metadata: Metadata = {
  title: 'Review',
}

async function ReviewDetailContent({ id }: { id: string }) {
  const session = await requireAuth()

  const [review, comments] = await Promise.all([
    getReviewById(id, session.userId),
    getCommentsByTarget(id, 'review', session.userId),
  ])

  if (!review) notFound()

  return (
    <>
      <Link
        href={`/${review.tmdbType}/${review.tmdbId}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} /> Back to {review.tmdbTitle}
      </Link>

      <ReviewCard review={review} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
          Discussion
        </h2>
        <CommentThread
          targetId={review._id}
          targetType="review"
          initialComments={comments}
        />
      </section>
    </>
  )
}

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:py-8">
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
            <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface" />
          </div>
        }
      >
        <ReviewDetailContent id={id} />
      </Suspense>
    </div>
  )
}
