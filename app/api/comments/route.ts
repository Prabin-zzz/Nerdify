import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Comment from '@/models/Comment'
import Post from '@/models/Post'
import Review from '@/models/Review'
import { getCommentsByTarget } from '@/lib/data/comments'
import { createNotification } from '@/lib/data/notifications'

const CreateCommentSchema = z.object({
  targetId: z.string(),
  targetType: z.enum(['post', 'review']),
  parentId: z.string().nullable().optional(),
  body: z.string().min(1, 'Comment cannot be empty').max(1000),
  isSpoiler: z.boolean().default(false),
})

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const targetId = request.nextUrl.searchParams.get('targetId') ?? ''
  const targetType = request.nextUrl.searchParams.get('targetType')

  if (!targetId || (targetType !== 'post' && targetType !== 'review')) {
    return NextResponse.json({ error: 'targetId and targetType are required' }, { status: 400 })
  }

  const comments = await getCommentsByTarget(targetId, targetType, session.userId)
  return NextResponse.json({ comments })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = CreateCommentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { targetId, targetType, parentId, isSpoiler } = parsed.data
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return NextResponse.json({ error: 'Invalid target ID' }, { status: 400 })
    }
    if (parentId && !mongoose.Types.ObjectId.isValid(parentId)) {
      return NextResponse.json({ error: 'Invalid parent comment ID' }, { status: 400 })
    }

    await connectDB()

    const targetAuthorId =
      targetType === 'post'
        ? (await Post.findById(targetId).select('authorId'))?.authorId?.toString()
        : (await Review.findById(targetId).select('authorId'))?.authorId?.toString()

    if (!targetAuthorId) {
      return NextResponse.json({ error: 'Target not found' }, { status: 404 })
    }

    const comment = await Comment.create({
      authorId: new mongoose.Types.ObjectId(session.userId),
      targetId: new mongoose.Types.ObjectId(targetId),
      targetType,
      parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
      body: parsed.data.body.trim(),
      isSpoiler,
    })

    const updateParentTarget =
      targetType === 'post'
        ? Post.findByIdAndUpdate(targetId, { $inc: { commentCount: 1 } })
        : Review.findByIdAndUpdate(targetId, { $inc: { commentCount: 1 } })

    const tasks: Promise<unknown>[] = [updateParentTarget]

    if (parentId) {
      const parentComment = await Comment.findByIdAndUpdate(parentId, {
        $inc: { replyCount: 1 },
      }).select('authorId')

      if (parentComment) {
        tasks.push(
          createNotification({
            recipientId: parentComment.authorId.toString(),
            actorId: session.userId,
            type: 'reply',
            targetId,
            targetType,
          })
        )
      }
    } else {
      tasks.push(
        createNotification({
          recipientId: targetAuthorId,
          actorId: session.userId,
          type: 'comment',
          targetId,
          targetType,
        })
      )
    }

    await Promise.all(tasks)

    const comments = await getCommentsByTarget(targetId, targetType, session.userId)
    return NextResponse.json({ commentId: comment._id.toString(), comments }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 })
  }
}
