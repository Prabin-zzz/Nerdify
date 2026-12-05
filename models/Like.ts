import mongoose, { Schema, type Document, type Model } from 'mongoose'

export type LikeTargetType = 'post' | 'review' | 'comment'

export interface ILikeDocument extends Document {
  userId: mongoose.Types.ObjectId
  targetId: mongoose.Types.ObjectId
  targetType: LikeTargetType
  createdAt: Date
}

const LikeSchema = new Schema<ILikeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    targetType: {
      type: String,
      enum: ['post', 'review', 'comment'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
)

LikeSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true })
LikeSchema.index({ targetId: 1, targetType: 1 })

const Like: Model<ILikeDocument> =
  (mongoose.models.Like as Model<ILikeDocument>) ??
  mongoose.model<ILikeDocument>('Like', LikeSchema)

export default Like
