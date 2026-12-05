import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Follow from '@/models/Follow'
import User from '@/models/User'
import { createNotification } from '@/lib/data/notifications'

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id: targetUserId } = await context.params
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 })
  }

  if (targetUserId === session.userId) {
    return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
  }

  await connectDB()

  const targetExists = await User.exists({ _id: targetUserId })
  if (!targetExists) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const followerObjId = new mongoose.Types.ObjectId(session.userId)
  const followingObjId = new mongoose.Types.ObjectId(targetUserId)

  const existing = await Follow.findOneAndDelete({
    followerId: followerObjId,
    followingId: followingObjId,
  })

  if (existing) {
    await Promise.all([
      User.findByIdAndUpdate(session.userId, { $inc: { followingCount: -1 } }),
      User.findByIdAndUpdate(targetUserId, { $inc: { followerCount: -1 } }),
    ])
    return NextResponse.json({ following: false })
  }

  await Follow.create({ followerId: followerObjId, followingId: followingObjId })
  await Promise.all([
    User.findByIdAndUpdate(session.userId, { $inc: { followingCount: 1 } }),
    User.findByIdAndUpdate(targetUserId, { $inc: { followerCount: 1 } }),
    createNotification({
      recipientId: targetUserId,
      actorId: session.userId,
      type: 'follow',
      targetId: session.userId,
      targetType: 'user',
    }),
  ])

  return NextResponse.json({ following: true })
}
