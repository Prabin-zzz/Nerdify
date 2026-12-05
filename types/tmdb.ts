export interface TmdbMediaSummary {
  id: number
  mediaType: 'movie' | 'tv'
  title: string
  overview: string
  posterPath: string | null
  backdropPath: string | null
  releaseDate: string | null
}

export interface TmdbCastMember {
  id: number
  name: string
  character: string
  profilePath: string | null
}

export interface TmdbGenre {
  id: number
  name: string
}

export interface TmdbMediaDetail extends TmdbMediaSummary {
  tagline: string | null
  runtime: number | null
  genres: TmdbGenre[]
  cast: TmdbCastMember[]
  status: string | null
  numberOfSeasons?: number
  numberOfEpisodes?: number
}
