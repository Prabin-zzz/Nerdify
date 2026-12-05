import type { PublicUser } from './user'

export interface CommentItem {
  _id: string
  author: PublicUser
  targetId: string
  targetType: 'post' | 'review'
  parentId: string | null
  body: string
  isSpoiler: boolean
  likeCount: number
  replyCount: number
  isLiked: boolean
  createdAt: string
  replies?: CommentItem[]
}
