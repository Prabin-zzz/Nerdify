import mongoose, { Schema, type Document, type Model } from 'mongoose'

export type NotificationType =
  | 'follow'
  | 'like_post'
  | 'like_review'
  | 'like_comment'
  | 'comment'
  | 'reply'

export type NotificationTargetType = 'user' | 'post' | 'review' | 'comment'

export interface INotificationDocument extends Document {
  recipientId: mongoose.Types.ObjectId
  actorId: mongoose.Types.ObjectId
  type: NotificationType
  targetId: mongoose.Types.ObjectId
  targetType: NotificationTargetType
  isRead: boolean
  createdAt: Date
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['follow', 'like_post', 'like_review', 'like_comment', 'comment', 'reply'],
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    targetType: {
      type: String,
      enum: ['user', 'post', 'review', 'comment'],
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
)

NotificationSchema.index({ recipientId: 1, createdAt: -1 })
NotificationSchema.index({ recipientId: 1, isRead: 1 })

const Notification: Model<INotificationDocument> =
  (mongoose.models.Notification as Model<INotificationDocument>) ??
  mongoose.model<INotificationDocument>('Notification', NotificationSchema)

export default Notification
