import mongoose, { Schema, type Document, type Model } from 'mongoose'

export interface IReviewDocument extends Document {
  authorId: mongoose.Types.ObjectId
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
  updatedAt: Date
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tmdbId: {
      type: Number,
      required: true,
    },
    tmdbType: {
      type: String,
      enum: ['movie', 'tv'],
      required: true,
    },
    tmdbTitle: {
      type: String,
      required: true,
      trim: true,
    },
    tmdbPosterPath: {
      type: String,
      default: null,
    },
    body: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      maxlength: [5000, 'Review cannot exceed 5000 characters'],
    },
    // Nerdify community rating (1–10 scale; visual symbol intentionally abstract)
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [10, 'Rating cannot exceed 10'],
    },
    isSpoiler: {
      type: Boolean,
      default: false,
    },
    likeCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false }
)

ReviewSchema.index({ authorId: 1, createdAt: -1 })
ReviewSchema.index({ tmdbId: 1, tmdbType: 1, createdAt: -1 })
ReviewSchema.index({ createdAt: -1 })

const Review: Model<IReviewDocument> =
  (mongoose.models.Review as Model<IReviewDocument>) ??
  mongoose.model<IReviewDocument>('Review', ReviewSchema)

export default Review
