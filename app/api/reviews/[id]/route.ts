import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Review from '@/models/Review'
import Comment from '@/models/Comment'
import Like from '@/models/Like'
import { getReviewById } from '@/lib/data/reviews'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const review = await getReviewById(id, session.userId)
  if (!review) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 })
  }
  return NextResponse.json({ review })
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid review ID' }, { status: 400 })
  }

  await connectDB()

  const review = await Review.findById(id)
  if (!review) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 })
  }
  if (review.authorId.toString() !== session.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await Promise.all([
    Review.deleteOne({ _id: review._id }),
    Comment.deleteMany({ targetId: review._id, targetType: 'review' }),
    Like.deleteMany({ targetId: review._id, targetType: 'review' }),
  ])

  return NextResponse.json({ ok: true })
}
