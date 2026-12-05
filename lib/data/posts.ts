import 'server-only'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import Post, { type PostType } from '@/models/Post'
import Review from '@/models/Review'
import Follow from '@/models/Follow'
import Like from '@/models/Like'
import { mapLeanUser } from '@/lib/data/users'
import type { PostItem } from '@/types/post'
import type { FeedItem, ReviewItem } from '@/types/review'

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

type LeanPostDoc = {
  _id: mongoose.Types.ObjectId
  authorId: PopulatedAuthor
  type: PostType
  body: string
  mediaUrls: string[]
  isSpoiler: boolean
  tmdbId: number | null
  tmdbType: 'movie' | 'tv' | null
  tmdbTitle: string | null
  tmdbPosterPath: string | null
  likeCount: number
  commentCount: number
  createdAt: Date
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

async function getLikedSet(
  userId: string | undefined,
  ids: mongoose.Types.ObjectId[],
  targetType: 'post' | 'review'
): Promise<Set<string>> {
  if (!userId || !ids.length || !mongoose.Types.ObjectId.isValid(userId)) {
    return new Set()
  }
  const likes = await Like.find({
    userId: new mongoose.Types.ObjectId(userId),
    targetType,
    targetId: { $in: ids },
  })
    .select('targetId')
    .lean()

  return new Set(likes.map((l) => l.targetId.toString()))
}

function mapPost(doc: LeanPostDoc, likedIds: Set<string>): PostItem {
  return {
    _id: doc._id.toString(),
    kind: 'post',
    author: mapLeanUser(doc.authorId),
    type: doc.type,
    body: doc.body,
    mediaUrls: doc.mediaUrls,
    isSpoiler: doc.isSpoiler,
    tmdbId: doc.tmdbId,
    tmdbType: doc.tmdbType,
    tmdbTitle: doc.tmdbTitle,
    tmdbPosterPath: doc.tmdbPosterPath,
    likeCount: doc.likeCount,
    commentCount: doc.commentCount,
    isLiked: likedIds.has(doc._id.toString()),
    createdAt: doc.createdAt.toISOString(),
  }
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

export async function getFollowingFeed(currentUserId: string, limit = 30): Promise<FeedItem[]> {
  await connectDB()

  const follows = await Follow.find({
    followerId: new mongoose.Types.ObjectId(currentUserId),
  })
    .select('followingId')
    .lean()

  const authorIds = [
    new mongoose.Types.ObjectId(currentUserId),
    ...follows.map((f) => f.followingId),
  ]

  const [posts, reviews] = await Promise.all([
    Post.find({ authorId: { $in: authorIds } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
      .lean() as Promise<LeanPostDoc[]>,
    Review.find({ authorId: { $in: authorIds } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
      .lean() as Promise<LeanReviewDoc[]>,
  ])

  const [likedPosts, likedReviews] = await Promise.all([
    getLikedSet(currentUserId, posts.map((p) => p._id), 'post'),
    getLikedSet(currentUserId, reviews.map((r) => r._id), 'review'),
  ])

  const combined: FeedItem[] = [
    ...posts.filter((p) => p.authorId).map((p) => mapPost(p, likedPosts)),
    ...reviews.filter((r) => r.authorId).map((r) => mapReview(r, likedReviews)),
  ]

  combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return combined.slice(0, limit)
}

export async function getExploreFeed(currentUserId?: string, limit = 30): Promise<FeedItem[]> {
  await connectDB()

  const [posts, reviews] = await Promise.all([
    Post.find()
      .sort({ createdAt: -1, likeCount: -1 })
      .limit(limit)
      .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
      .lean() as Promise<LeanPostDoc[]>,
    Review.find()
      .sort({ createdAt: -1, likeCount: -1 })
      .limit(limit)
      .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
      .lean() as Promise<LeanReviewDoc[]>,
  ])

  const [likedPosts, likedReviews] = await Promise.all([
    getLikedSet(currentUserId, posts.map((p) => p._id), 'post'),
    getLikedSet(currentUserId, reviews.map((r) => r._id), 'review'),
  ])

  const combined: FeedItem[] = [
    ...posts.filter((p) => p.authorId).map((p) => mapPost(p, likedPosts)),
    ...reviews.filter((r) => r.authorId).map((r) => mapReview(r, likedReviews)),
  ]

  combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return combined.slice(0, limit)
}

export async function getPostById(postId: string, currentUserId?: string): Promise<PostItem | null> {
  if (!mongoose.Types.ObjectId.isValid(postId)) return null

  await connectDB()

  const doc = (await Post.findById(postId)
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanPostDoc | null

  if (!doc || !doc.authorId) return null

  const likedIds = await getLikedSet(currentUserId, [doc._id], 'post')
  return mapPost(doc, likedIds)
}

export async function getPostsByUser(
  userId: string,
  currentUserId?: string,
  limit = 30
): Promise<PostItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return []

  await connectDB()

  const docs = (await Post.find({ authorId: new mongoose.Types.ObjectId(userId) })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanPostDoc[]

  const likedIds = await getLikedSet(currentUserId, docs.map((d) => d._id), 'post')
  return docs.filter((d) => d.authorId).map((d) => mapPost(d, likedIds))
}
