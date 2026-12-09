import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAuth } from '@/lib/auth'
import { getPostById } from '@/lib/data/posts'
import { getCommentsByTarget } from '@/lib/data/comments'
import PostCard from '@/components/post/PostCard'
import CommentThread from '@/components/comment/CommentThread'

export const metadata: Metadata = {
  title: 'Post',
}

async function PostDetailContent({ id }: { id: string }) {
  const session = await requireAuth()

  const [post, comments] = await Promise.all([
    getPostById(id, session.userId),
    getCommentsByTarget(id, 'post', session.userId),
  ])

  if (!post) notFound()

  return (
    <>
      <PostCard post={post} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
          Discussion
        </h2>
        <CommentThread
          targetId={post._id}
          targetType="post"
          initialComments={comments}
        />
      </section>
    </>
  )
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:py-8">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} /> Back to feed
      </Link>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
            <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface" />
          </div>
        }
      >
        <PostDetailContent id={id} />
      </Suspense>
    </div>
  )
}
