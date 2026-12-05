import mongoose, { Schema, type Document, type Model } from 'mongoose'

export type PostType = 'text' | 'image' | 'gif'
export type MediaRefType = 'movie' | 'tv'

export interface IPostDocument extends Document {
  authorId: mongoose.Types.ObjectId
  type: PostType
  body: string
  mediaUrls: string[]
  isSpoiler: boolean
  tmdbId: number | null
  tmdbType: MediaRefType | null
  tmdbTitle: string | null
  tmdbPosterPath: string | null
  likeCount: number
  commentCount: number
  createdAt: Date
  updatedAt: Date
}

const PostSchema = new Schema<IPostDocument>(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['text', 'image', 'gif'],
      default: 'text',
      required: true,
    },
    body: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Post cannot exceed 2000 characters'],
    },
    mediaUrls: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length <= 4,
        message: 'A post can have at most 4 media items',
      },
    },
    isSpoiler: {
      type: Boolean,
      default: false,
    },
    tmdbId: {
      type: Number,
      default: null,
    },
    tmdbType: {
      type: String,
      enum: ['movie', 'tv', null],
      default: null,
    },
    tmdbTitle: {
      type: String,
      default: null,
    },
    tmdbPosterPath: {
      type: String,
      default: null,
    },
    likeCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false }
)

PostSchema.index({ authorId: 1, createdAt: -1 })
PostSchema.index({ createdAt: -1 })
PostSchema.index({ tmdbId: 1, tmdbType: 1, createdAt: -1 })

const Post: Model<IPostDocument> =
  (mongoose.models.Post as Model<IPostDocument>) ??
  mongoose.model<IPostDocument>('Post', PostSchema)

export default Post
