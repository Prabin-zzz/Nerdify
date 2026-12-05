import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Post from '@/models/Post'
import User from '@/models/User'
import Comment from '@/models/Comment'
import Like from '@/models/Like'
import { getPostById } from '@/lib/data/posts'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const post = await getPostById(id, session.userId)
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }
  return NextResponse.json({ post })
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
    return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 })
  }

  await connectDB()

  const post = await Post.findById(id)
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }
  if (post.authorId.toString() !== session.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await Promise.all([
    Post.deleteOne({ _id: post._id }),
    Comment.deleteMany({ targetId: post._id, targetType: 'post' }),
    Like.deleteMany({ targetId: post._id, targetType: 'post' }),
    User.findByIdAndUpdate(session.userId, { $inc: { postCount: -1 } }),
  ])

  return NextResponse.json({ ok: true })
}
