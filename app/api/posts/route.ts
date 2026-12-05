import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Post from '@/models/Post'
import User from '@/models/User'
import { getExploreFeed, getFollowingFeed, getPostById } from '@/lib/data/posts'

const CreatePostSchema = z
  .object({
    type: z.enum(['text', 'image', 'gif']).default('text'),
    body: z.string().max(2000).default(''),
    mediaUrls: z.array(z.string().url()).max(4).default([]),
    isSpoiler: z.boolean().default(false),
    tmdbId: z.number().int().positive().nullable().optional(),
    tmdbType: z.enum(['movie', 'tv']).nullable().optional(),
    tmdbTitle: z.string().max(200).nullable().optional(),
    tmdbPosterPath: z.string().max(300).nullable().optional(),
  })
  .refine((data) => data.body.trim().length > 0 || data.mediaUrls.length > 0, {
    message: 'Add text or at least one image/GIF to post',
    path: ['body'],
  })

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const mode = request.nextUrl.searchParams.get('feed') ?? 'following'
  const items =
    mode === 'explore'
      ? await getExploreFeed(session.userId)
      : await getFollowingFeed(session.userId)

  return NextResponse.json({ items })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId || !mongoose.Types.ObjectId.isValid(session.userId)) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in again.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = CreatePostSchema.safeParse(body)
    if (!parsed.success) {
      const details = parsed.error.flatten().fieldErrors
      const firstError = Object.values(details).flat()[0]
      return NextResponse.json(
        { error: firstError ?? 'Validation failed', details },
        { status: 400 }
      )
    }

    await connectDB()

    const data = parsed.data
    const derivedType =
      data.mediaUrls.length === 0 ? 'text' : data.type === 'text' ? 'image' : data.type

    const created = await Post.create({
      authorId: new mongoose.Types.ObjectId(session.userId),
      type: derivedType,
      body: data.body.trim(),
      mediaUrls: data.mediaUrls,
      isSpoiler: data.isSpoiler,
      tmdbId: data.tmdbId ?? null,
      tmdbType: data.tmdbType ?? null,
      tmdbTitle: data.tmdbTitle ?? null,
      tmdbPosterPath: data.tmdbPosterPath ?? null,
    })

    await User.findByIdAndUpdate(session.userId, { $inc: { postCount: 1 } })
    const post = await getPostById(created._id.toString(), session.userId)
    if (!post) {
      return NextResponse.json(
        { error: 'Post was saved, but could not be loaded.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ post }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/posts]', err)
    const message = err instanceof Error ? err.message : 'Failed to create post'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
