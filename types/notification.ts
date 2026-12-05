import type { PublicUser } from './user'

export type NotificationType =
  | 'follow'
  | 'like_post'
  | 'like_review'
  | 'like_comment'
  | 'comment'
  | 'reply'

export interface NotificationItem {
  _id: string
  actor: PublicUser
  type: NotificationType
  targetId: string
  targetType: 'user' | 'post' | 'review' | 'comment'
  isRead: boolean
  createdAt: string
}
