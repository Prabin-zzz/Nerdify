import type { PublicUser } from './user'

export interface ReviewItem {
  _id: string
  kind: 'review'
  author: PublicUser
  tmdbId: number
  tmdbType: 'movie' | 'tv'
  tmdbTitle: string
  tmdbPosterPath: string | null
  body: string
  rating: number
  isSpoiler: boolean
  likeCount: number
  commentCount: number
  isLiked: boolean
  createdAt: string
}

export interface CommunityRatingStats {
  averageRating: number | null
  totalReviews: number
}

export type FeedItem =
  | (import('./post').PostItem)
  | ReviewItem
