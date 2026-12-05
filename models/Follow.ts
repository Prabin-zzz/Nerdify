import mongoose, { Schema, type Document, type Model } from 'mongoose'

export interface IFollowDocument extends Document {
  followerId: mongoose.Types.ObjectId
  followingId: mongoose.Types.ObjectId
  createdAt: Date
}

const FollowSchema = new Schema<IFollowDocument>(
  {
    followerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    followingId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
)

FollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true })
FollowSchema.index({ followingId: 1 })

const Follow: Model<IFollowDocument> =
  (mongoose.models.Follow as Model<IFollowDocument>) ??
  mongoose.model<IFollowDocument>('Follow', FollowSchema)

export default Follow
