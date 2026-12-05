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

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await requireAuth()
  const { id } = await params

  const [post, comments] = await Promise.all([
    getPostById(id, session.userId),
    getCommentsByTarget(id, 'post', session.userId),
  ])

  if (!post) notFound()

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:py-8">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} /> Back to feed
      </Link>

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
    </div>
  )
}
