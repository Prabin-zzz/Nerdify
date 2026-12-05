/** Minimum data stored in the JWT session cookie — keep it small. */
export interface SessionPayload {
  userId: string
  expiresAt: Date
}

/** Full user shape returned from MongoDB. Never expose `passwordHash` to clients. */
export interface IUser {
  _id: string
  username: string
  email: string
  displayName: string
  bio: string
  avatarUrl: string | null
  followerCount: number
  followingCount: number
  postCount: number
  createdAt: string
  updatedAt: string
}

/**
 * Safe user subset that can be serialised and passed to client components.
 * No email, no password hash.
 */
export interface PublicUser {
  _id: string
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string
  followerCount: number
  followingCount: number
  postCount: number
}

/** Generic Server Action / API route form-state shape. */
export interface ActionState {
  errors?: Record<string, string[] | undefined>
  message?: string
}
