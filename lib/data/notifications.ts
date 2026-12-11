import 'server-only'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import Notification, {
  type NotificationTargetType,
  type NotificationType,
} from '@/models/Notification'
import { mapLeanUser } from '@/lib/data/users'
import type { NotificationItem } from '@/types/notification'

type PopulatedActor = {
  _id: mongoose.Types.ObjectId
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string
  followerCount: number
  followingCount: number
  postCount: number
}

type LeanNotificationDoc = {
  _id: mongoose.Types.ObjectId
  actorId: PopulatedActor
  type: NotificationType
  targetId: mongoose.Types.ObjectId
  targetType: NotificationTargetType
  isRead: boolean
  createdAt: Date
}

export async function createNotification(params: {
  recipientId: string
  actorId: string
  type: NotificationType
  targetId: string
  targetType: NotificationTargetType
}): Promise<void> {
  if (params.recipientId === params.actorId) return
  if (
    !mongoose.Types.ObjectId.isValid(params.recipientId) ||
    !mongoose.Types.ObjectId.isValid(params.actorId) ||
    !mongoose.Types.ObjectId.isValid(params.targetId)
  ) {
    return
  }

  await connectDB()

  await Notification.create({
    recipientId: new mongoose.Types.ObjectId(params.recipientId),
    actorId: new mongoose.Types.ObjectId(params.actorId),
    type: params.type,
    targetId: new mongoose.Types.ObjectId(params.targetId),
    targetType: params.targetType,
  })
}

export async function getNotificationsForUser(
  userId: string,
  limit = 40
): Promise<NotificationItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return []

  await connectDB()

  const docs = (await Notification.find({
    recipientId: new mongoose.Types.ObjectId(userId),
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate<{ actorId: PopulatedActor }>(
      'actorId',
      'username displayName avatarUrl bio followerCount followingCount postCount'
    )
    .lean()) as LeanNotificationDoc[]

  return docs
    .filter((d) => d.actorId)
    .map((d) => ({
      _id: d._id.toString(),
      actor: mapLeanUser(d.actorId),
      type: d.type,
      targetId: d.targetId.toString(),
      targetType: d.targetType,
      isRead: d.isRead,
      createdAt: d.createdAt.toISOString(),
    }))
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return 0

  await connectDB()

  // Populate actorId so notifications from deleted users aren't counted
  // (matches getNotificationsForUser's filter).
  const unread = await Notification.find({
    recipientId: new mongoose.Types.ObjectId(userId),
    isRead: false,
  })
    .select('actorId')
    .populate('actorId', '_id')
    .lean()

  return unread.filter((n) => Boolean(n.actorId)).length
}
