import mongoose, { Schema, type Document, type Model } from 'mongoose'

export interface IUserDocument extends Document {
  username: string
  email: string
  passwordHash: string
  displayName: string
  bio: string
  avatarUrl: string | null
  followerCount: number
  followingCount: number
  postCount: number
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUserDocument>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-z0-9_]+$/, 'Username may only contain letters, numbers and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      maxlength: [50, 'Display name cannot exceed 50 characters'],
    },
    bio: {
      type: String,
      default: '',
      maxlength: [300, 'Bio cannot exceed 300 characters'],
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    followerCount:  { type: Number, default: 0, min: 0 },
    followingCount: { type: Number, default: 0, min: 0 },
    postCount:      { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false }
)

const User: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument>) ??
  mongoose.model<IUserDocument>('User', UserSchema)

export default User
