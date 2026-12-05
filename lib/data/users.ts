import 'server-only'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import Follow from '@/models/Follow'
import type { PublicUser } from '@/types/user'

type LeanUser = {
  _id: mongoose.Types.ObjectId
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string
  followerCount: number
  followingCount: number
  postCount: number
}

const PUBLIC_USER_FIELDS =
  'username displayName avatarUrl bio followerCount followingCount postCount'

export function mapLeanUser(doc: LeanUser): PublicUser {
  return {
    _id: doc._id.toString(),
    username: doc.username,
    displayName: doc.displayName,
    avatarUrl: doc.avatarUrl,
    bio: doc.bio,
    followerCount: doc.followerCount,
    followingCount: doc.followingCount,
    postCount: doc.postCount,
  }
}

/** Fetch a safe public user object by MongoDB ID. Returns null if not found. */
export async function getUserById(id: string): Promise<PublicUser | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null

  await connectDB()

  const doc = await User.findById(id).select<LeanUser>(PUBLIC_USER_FIELDS).lean()
  return doc ? mapLeanUser(doc) : null
}

/** Fetch a safe public user object by username. Returns null if not found. */
export async function getUserByUsername(username: string): Promise<PublicUser | null> {
  await connectDB()

  const doc = await User.findOne({ username: username.toLowerCase() })
    .select<LeanUser>(PUBLIC_USER_FIELDS)
    .lean()

  return doc ? mapLeanUser(doc) : null
}

/** Check whether `followerId` follows `followingId`. */
export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(followerId) ||
    !mongoose.Types.ObjectId.isValid(followingId)
  ) {
    return false
  }

  await connectDB()

  const exists = await Follow.exists({
    followerId: new mongoose.Types.ObjectId(followerId),
    followingId: new mongoose.Types.ObjectId(followingId),
  })
  return Boolean(exists)
}

/** Search users by username or displayName. */
export async function searchUsers(query: string, limit = 10): Promise<PublicUser[]> {
  const trimmed = query.trim()
  if (!trimmed) return []

  await connectDB()

  const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  const docs = await User.find({
    $or: [{ username: regex }, { displayName: regex }],
  })
    .select<LeanUser>(PUBLIC_USER_FIELDS)
    .limit(limit)
    .lean()

  return docs.map(mapLeanUser)
}
