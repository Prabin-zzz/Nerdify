import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Post from '@/models/Post'
import Like from '@/models/Like'
import { createNotification } from '@/lib/data/notifications'

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id: postId } = await context.params
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 })
  }

  await connectDB()

  const post = await Post.findById(postId).select('authorId likeCount')
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  const userObjId = new mongoose.Types.ObjectId(session.userId)
  const targetObjId = new mongoose.Types.ObjectId(postId)

  // Toggle pattern: if a Like document already exists, delete it and decrement likeCount;
  // otherwise insert a new Like document and increment likeCount atomically with $inc.
  const existing = await Like.findOneAndDelete({
    userId: userObjId,
    targetId: targetObjId,
    targetType: 'post',
  })

  if (existing) {
    const updated = await Post.findByIdAndUpdate(
      postId,
      { $inc: { likeCount: -1 } },
      { new: true }
    )
    return NextResponse.json({
      liked: false,
      likeCount: Math.max(0, updated?.likeCount ?? 0),
    })
  }

  await Like.create({
    userId: userObjId,
    targetId: targetObjId,
    targetType: 'post',
  })

  const [updated] = await Promise.all([
    Post.findByIdAndUpdate(postId, { $inc: { likeCount: 1 } }, { new: true }),
    createNotification({
      recipientId: post.authorId.toString(),
      actorId: session.userId,
      type: 'like_post',
      targetId: postId,
      targetType: 'post',
    }),
  ])

  return NextResponse.json({
    liked: true,
    likeCount: updated?.likeCount ?? post.likeCount + 1,
  })
}
