import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Review from '@/models/Review'
import { getReviewById, getReviewsByTmdb } from '@/lib/data/reviews'

const CreateReviewSchema = z.object({
  tmdbId: z.number().int().positive(),
  tmdbType: z.enum(['movie', 'tv']),
  tmdbTitle: z.string().min(1).max(200),
  tmdbPosterPath: z.string().max(300).nullable().optional(),
  body: z.string().min(1, 'Review text is required').max(5000),
  rating: z.number().int().min(1).max(10),
  isSpoiler: z.boolean().default(false),
})

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const tmdbId = Number(request.nextUrl.searchParams.get('tmdbId'))
  const tmdbType = request.nextUrl.searchParams.get('tmdbType')

  if (!tmdbId || (tmdbType !== 'movie' && tmdbType !== 'tv')) {
    return NextResponse.json({ error: 'tmdbId and tmdbType are required' }, { status: 400 })
  }

  const reviews = await getReviewsByTmdb(tmdbId, tmdbType, session.userId)
  return NextResponse.json({ reviews })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId || !mongoose.Types.ObjectId.isValid(session.userId)) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in again.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = CreateReviewSchema.safeParse(body)
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors
      const firstError = Object.values(fieldErrors).flat()[0]
      return NextResponse.json(
        { error: firstError ?? 'Validation failed', details: fieldErrors },
        { status: 400 }
      )
    }

    await connectDB()

    const created = await Review.create({
      authorId: new mongoose.Types.ObjectId(session.userId),
      tmdbId: parsed.data.tmdbId,
      tmdbType: parsed.data.tmdbType,
      tmdbTitle: parsed.data.tmdbTitle.trim(),
      tmdbPosterPath: parsed.data.tmdbPosterPath ?? null,
      body: parsed.data.body.trim(),
      rating: parsed.data.rating,
      isSpoiler: parsed.data.isSpoiler,
    })

    const review = await getReviewById(created._id.toString(), session.userId)
    if (!review) {
      return NextResponse.json(
        { error: 'Review was saved, but user profile could not be loaded.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ review }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/reviews]', err)
    const message = err instanceof Error ? err.message : 'Failed to create review'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
