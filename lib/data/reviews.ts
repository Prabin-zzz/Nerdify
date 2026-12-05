import 'server-only'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import Review from '@/models/Review'
import Like from '@/models/Like'
import { mapLeanUser } from '@/lib/data/users'
import type { CommunityRatingStats, ReviewItem } from '@/types/review'

type PopulatedAuthor = {
  _id: mongoose.Types.ObjectId
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string
  followerCount: number
  followingCount: number
  postCount: number
}

type LeanReviewDoc = {
  _id: mongoose.Types.ObjectId
  authorId: PopulatedAuthor
  tmdbId: number
  tmdbType: 'movie' | 'tv'
  tmdbTitle: string
  tmdbPosterPath: string | null
  body: string
  rating: number
  isSpoiler: boolean
  likeCount: number
  commentCount: number
  createdAt: Date
}

const AUTHOR_SELECT = 'username displayName avatarUrl bio followerCount followingCount postCount'

async function getLikedReviewSet(
  userId: string | undefined,
  ids: mongoose.Types.ObjectId[]
): Promise<Set<string>> {
  if (!userId || !ids.length || !mongoose.Types.ObjectId.isValid(userId)) {
    return new Set()
  }
  const likes = await Like.find({
    userId: new mongoose.Types.ObjectId(userId),
    targetType: 'review',
    targetId: { $in: ids },
  })
    .select('targetId')
    .lean()
  return new Set(likes.map((l) => l.targetId.toString()))
}

function mapReview(doc: LeanReviewDoc, likedIds: Set<string>): ReviewItem {
  return {
    _id: doc._id.toString(),
    kind: 'review',
    author: mapLeanUser(doc.authorId),
    tmdbId: doc.tmdbId,
    tmdbType: doc.tmdbType,
    tmdbTitle: doc.tmdbTitle,
    tmdbPosterPath: doc.tmdbPosterPath,
    body: doc.body,
    rating: doc.rating,
    isSpoiler: doc.isSpoiler,
    likeCount: doc.likeCount,
    commentCount: doc.commentCount,
    isLiked: likedIds.has(doc._id.toString()),
    createdAt: doc.createdAt.toISOString(),
  }
}

export async function getReviewsByTmdb(
  tmdbId: number,
  tmdbType: 'movie' | 'tv',
  currentUserId?: string,
  limit = 30
): Promise<ReviewItem[]> {
  await connectDB()

  const docs = (await Review.find({ tmdbId, tmdbType })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanReviewDoc[]

  const likedIds = await getLikedReviewSet(currentUserId, docs.map((d) => d._id))
  return docs.filter((d) => d.authorId).map((d) => mapReview(d, likedIds))
}

export async function getCommunityRatingStats(
  tmdbId: number,
  tmdbType: 'movie' | 'tv'
): Promise<CommunityRatingStats> {
  await connectDB()

  const result = await Review.aggregate<{ avg: number; count: number }>([
    { $match: { tmdbId, tmdbType } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])

  if (!result.length) {
    return { averageRating: null, totalReviews: 0 }
  }

  return {
    averageRating: Math.round(result[0].avg * 10) / 10,
    totalReviews: result[0].count,
  }
}

export async function getReviewById(
  reviewId: string,
  currentUserId?: string
): Promise<ReviewItem | null> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) return null

  await connectDB()

  const doc = (await Review.findById(reviewId)
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanReviewDoc | null

  if (!doc || !doc.authorId) return null

  const likedIds = await getLikedReviewSet(currentUserId, [doc._id])
  return mapReview(doc, likedIds)
}

export async function getReviewsByUser(
  userId: string,
  currentUserId?: string,
  limit = 30
): Promise<ReviewItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return []

  await connectDB()

  const docs = (await Review.find({ authorId: new mongoose.Types.ObjectId(userId) })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanReviewDoc[]

  const likedIds = await getLikedReviewSet(currentUserId, docs.map((d) => d._id))
  return docs.filter((d) => d.authorId).map((d) => mapReview(d, likedIds))
}
