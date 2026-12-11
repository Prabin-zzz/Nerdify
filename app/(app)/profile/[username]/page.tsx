import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireAuth } from '@/lib/auth'
import { getUserByUsername, isFollowing } from '@/lib/data/users'
import { getPostsByUser } from '@/lib/data/posts'
import { getReviewsByUser } from '@/lib/data/reviews'
import ProfileHeader from '@/components/profile/ProfileHeader'
import FeedList from '@/components/feed/FeedList'
import type { FeedItem } from '@/types/review'

export const metadata: Metadata = {
  title: 'Profile',
}

async function ProfileContent({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const session = await requireAuth()
  const profile = await getUserByUsername(username)
  if (!profile) notFound()

  const isOwnProfile = profile._id === session.userId

  const [following, posts, reviews] = await Promise.all([
    isOwnProfile ? Promise.resolve(false) : isFollowing(session.userId, profile._id),
    getPostsByUser(profile._id, session.userId),
    getReviewsByUser(profile._id, session.userId),
  ])

  const combined: FeedItem[] = [...posts, ...reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <>
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        initialFollowing={following}
        reviewCount={reviews.length}
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
          Posts & Reviews
        </h2>
        <FeedList
          initialItems={combined}
          showComposer={isOwnProfile}
          emptyTitle="No activity yet"
          emptySubtitle={
            isOwnProfile
              ? 'Share your first post or write a movie review!'
              : `@${profile.username} hasn't posted anything yet.`
          }
        />
      </section>
    </>
  )
}

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:py-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
          </div>
        }
      >
        <ProfileContent params={params} />
      </Suspense>
    </div>
  )
}
