import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Review from '@/models/Review'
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

  const { id: reviewId } = await context.params
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return NextResponse.json({ error: 'Invalid review ID' }, { status: 400 })
  }

  await connectDB()

  const review = await Review.findById(reviewId).select('authorId likeCount')
  if (!review) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 })
  }

  const userObjId = new mongoose.Types.ObjectId(session.userId)
  const targetObjId = new mongoose.Types.ObjectId(reviewId)

  const existing = await Like.findOneAndDelete({
    userId: userObjId,
    targetId: targetObjId,
    targetType: 'review',
  })

  if (existing) {
    const updated = await Review.findByIdAndUpdate(
      reviewId,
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
    targetType: 'review',
  })

  const [updated] = await Promise.all([
    Review.findByIdAndUpdate(reviewId, { $inc: { likeCount: 1 } }, { new: true }),
    createNotification({
      recipientId: review.authorId.toString(),
      actorId: session.userId,
      type: 'like_review',
      targetId: reviewId,
      targetType: 'review',
    }),
  ])

  return NextResponse.json({
    liked: true,
    likeCount: updated?.likeCount ?? review.likeCount + 1,
  })
}
