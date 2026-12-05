import type { PublicUser } from './user'

export type PostType = 'text' | 'image' | 'gif'

export interface PostItem {
  _id: string
  kind: 'post'
  author: PublicUser
  type: PostType
  body: string
  mediaUrls: string[]
  isSpoiler: boolean
  tmdbId: number | null
  tmdbType: 'movie' | 'tv' | null
  tmdbTitle: string | null
  tmdbPosterPath: string | null
  likeCount: number
  commentCount: number
  isLiked: boolean
  createdAt: string
}
