import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Comment from '@/models/Comment'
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

  const { id: commentId } = await context.params
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    return NextResponse.json({ error: 'Invalid comment ID' }, { status: 400 })
  }

  await connectDB()

  const comment = await Comment.findById(commentId).select(
    'authorId likeCount targetId targetType'
  )
  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }

  const userObjId = new mongoose.Types.ObjectId(session.userId)
  const targetObjId = new mongoose.Types.ObjectId(commentId)

  const existing = await Like.findOneAndDelete({
    userId: userObjId,
    targetId: targetObjId,
    targetType: 'comment',
  })

  if (existing) {
    const updated = await Comment.findByIdAndUpdate(
      commentId,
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
    targetType: 'comment',
  })

  const [updated] = await Promise.all([
    Comment.findByIdAndUpdate(commentId, { $inc: { likeCount: 1 } }, { new: true }),
    createNotification({
      recipientId: comment.authorId.toString(),
      actorId: session.userId,
      type: 'like_comment',
      targetId: comment.targetId.toString(),
      targetType: comment.targetType,
    }),
  ])

  return NextResponse.json({
    liked: true,
    likeCount: updated?.likeCount ?? comment.likeCount + 1,
  })
}
