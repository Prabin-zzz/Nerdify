import mongoose, { Schema, type Document, type Model } from 'mongoose'

export type CommentTargetType = 'post' | 'review'

export interface ICommentDocument extends Document {
  authorId: mongoose.Types.ObjectId
  targetId: mongoose.Types.ObjectId
  targetType: CommentTargetType
  parentId: mongoose.Types.ObjectId | null
  body: string
  isSpoiler: boolean
  likeCount: number
  replyCount: number
  createdAt: Date
  updatedAt: Date
}

const CommentSchema = new Schema<ICommentDocument>(
  {
    authorId: {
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
      enum: ['post', 'review'],
      required: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    body: {
      type: String,
      required: [true, 'Comment cannot be empty'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    isSpoiler: {
      type: Boolean,
      default: false,
    },
    likeCount: { type: Number, default: 0, min: 0 },
    replyCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false }
)

CommentSchema.index({ targetId: 1, targetType: 1, parentId: 1, createdAt: 1 })
CommentSchema.index({ parentId: 1, createdAt: 1 })

const Comment: Model<ICommentDocument> =
  (mongoose.models.Comment as Model<ICommentDocument>) ??
  mongoose.model<ICommentDocument>('Comment', CommentSchema)

export default Comment
