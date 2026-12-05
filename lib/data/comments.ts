import 'server-only'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import Comment, { type CommentTargetType } from '@/models/Comment'
import Like from '@/models/Like'
import { mapLeanUser } from '@/lib/data/users'
import type { CommentItem } from '@/types/comment'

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

type LeanCommentDoc = {
  _id: mongoose.Types.ObjectId
  authorId: PopulatedAuthor
  targetId: mongoose.Types.ObjectId
  targetType: CommentTargetType
  parentId: mongoose.Types.ObjectId | null
  body: string
  isSpoiler: boolean
  likeCount: number
  replyCount: number
  createdAt: Date
}

const AUTHOR_SELECT = 'username displayName avatarUrl bio followerCount followingCount postCount'

export async function getCommentsByTarget(
  targetId: string,
  targetType: CommentTargetType,
  currentUserId?: string
): Promise<CommentItem[]> {
  if (!mongoose.Types.ObjectId.isValid(targetId)) return []

  await connectDB()

  const docs = (await Comment.find({
    targetId: new mongoose.Types.ObjectId(targetId),
    targetType,
  })
    .sort({ createdAt: 1 })
    .populate<{ authorId: PopulatedAuthor }>('authorId', AUTHOR_SELECT)
    .lean()) as LeanCommentDoc[]

  const validDocs = docs.filter((d) => d.authorId)

  let likedIds = new Set<string>()
  if (currentUserId && validDocs.length && mongoose.Types.ObjectId.isValid(currentUserId)) {
    const likes = await Like.find({
      userId: new mongoose.Types.ObjectId(currentUserId),
      targetType: 'comment',
      targetId: { $in: validDocs.map((d) => d._id) },
    })
      .select('targetId')
      .lean()
    likedIds = new Set(likes.map((l) => l.targetId.toString()))
  }

  const byId = new Map<string, CommentItem>()
  const topLevel: CommentItem[] = []

  for (const d of validDocs) {
    const item: CommentItem = {
      _id: d._id.toString(),
      author: mapLeanUser(d.authorId),
      targetId: d.targetId.toString(),
      targetType: d.targetType,
      parentId: d.parentId ? d.parentId.toString() : null,
      body: d.body,
      isSpoiler: d.isSpoiler,
      likeCount: d.likeCount,
      replyCount: d.replyCount,
      isLiked: likedIds.has(d._id.toString()),
      createdAt: d.createdAt.toISOString(),
      replies: [],
    }
    byId.set(item._id, item)
  }

  for (const item of byId.values()) {
    if (item.parentId && byId.has(item.parentId)) {
      byId.get(item.parentId)!.replies!.push(item)
    } else {
      topLevel.push(item)
    }
  }

  return topLevel
}
