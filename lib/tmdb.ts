import 'server-only'
import { cacheLife } from 'next/cache'
import type { TmdbCastMember, TmdbMediaDetail, TmdbMediaSummary } from '@/types/tmdb'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

export function isTmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY)
}

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'
): string | null {
  if (!path) return null
  return `${TMDB_IMAGE_BASE}/${size}${path}`
}

async function fetchWithRetry(
  url: string,
  headers: Record<string, string>
): Promise<Response> {
  try {
    return await fetch(url, {
      headers,
      signal: AbortSignal.timeout(8000),
    })
  } catch (firstErr) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    try {
      return await fetch(url, {
        headers,
        signal: AbortSignal.timeout(8000),
      })
    } catch {
      throw firstErr
    }
  }
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T | null> {
  // MANUAL SETUP: Add your TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY to .env.local
  const token = process.env.TMDB_READ_ACCESS_TOKEN
  const apiKey = process.env.TMDB_API_KEY

  if (!token && !apiKey) {
    return null
  }

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  try {
    if (token) {
      const res = await fetchWithRetry(url.toString(), {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      })
      if (res.ok) {
        return (await res.json()) as T
      }
      console.error(`[TMDB] ${endpoint} failed with Bearer token: HTTP ${res.status}`)
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`TMDB returned HTTP ${res.status}`)
      }
      if (res.status !== 401 || !apiKey) {
        return null
      }
    }

    if (apiKey) {
      url.searchParams.set('api_key', apiKey)
      const res = await fetchWithRetry(url.toString(), {
        Accept: 'application/json',
      })
      if (res.ok) {
        return (await res.json()) as T
      }
      console.error(`[TMDB] ${endpoint} failed with API key: HTTP ${res.status}`)
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`TMDB returned HTTP ${res.status}`)
      }
    }

    return null
  } catch (err) {
    console.error(`[TMDB] ${endpoint} request error:`, err)
    throw err

  }
}

interface RawSearchResult {
  id: number
  media_type?: string
  title?: string
  name?: string
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
  release_date?: string
  first_air_date?: string
}

function mapSummary(item: RawSearchResult, fallbackType?: 'movie' | 'tv'): TmdbMediaSummary | null {
  const mediaType = (item.media_type === 'movie' || item.media_type === 'tv'
    ? item.media_type
    : fallbackType) as 'movie' | 'tv' | undefined

  if (!mediaType) return null

  return {
    id: item.id,
    mediaType,
    title: item.title ?? item.name ?? 'Untitled',
    overview: item.overview ?? '',
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    releaseDate: item.release_date ?? item.first_air_date ?? null,
  }
}

export async function searchTmdbMulti(query: string): Promise<TmdbMediaSummary[]> {
  'use cache'
  cacheLife('hours')

  const trimmed = query.trim()
  if (!trimmed) return []

  const data = await tmdbFetch<{ results?: RawSearchResult[] }>('/search/multi', {
    query: trimmed,
    include_adult: 'false',
    language: 'en-US',
    page: '1',
  })

  if (!data?.results) return []

  return data.results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .map((r) => mapSummary(r))
    .filter((r): r is TmdbMediaSummary => r !== null)
}

export async function getTmdbTrending(): Promise<TmdbMediaSummary[]> {
  'use cache'
  cacheLife('hours')

  const data = await tmdbFetch<{ results?: RawSearchResult[] }>('/trending/all/week', {
    language: 'en-US',
  })

  if (!data?.results) return []

  return data.results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 12)
    .map((r) => mapSummary(r))
    .filter((r): r is TmdbMediaSummary => r !== null)
}

interface RawDetailResponse {
  id: number
  title?: string
  name?: string
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
  release_date?: string
  first_air_date?: string
  tagline?: string
  runtime?: number
  episode_run_time?: number[]
  genres?: { id: number; name: string }[]
  status?: string
  number_of_seasons?: number
  number_of_episodes?: number
  credits?: {
    cast?: {
      id: number
      name: string
      character?: string
      profile_path?: string | null
    }[]
  }
}

export async function getTmdbDetails(
  mediaType: 'movie' | 'tv',
  tmdbId: number
): Promise<TmdbMediaDetail | null> {
  'use cache'
  cacheLife('hours')

  const data = await tmdbFetch<RawDetailResponse>(`/${mediaType}/${tmdbId}`, {
    append_to_response: 'credits',
    language: 'en-US',
  })

  if (!data) return null

  const cast: TmdbCastMember[] = (data.credits?.cast ?? []).slice(0, 12).map((c) => ({
    id: c.id,
    name: c.name,
    character: c.character ?? '',
    profilePath: c.profile_path ?? null,
  }))

  return {
    id: data.id,
    mediaType,
    title: data.title ?? data.name ?? 'Untitled',
    overview: data.overview ?? '',
    posterPath: data.poster_path ?? null,
    backdropPath: data.backdrop_path ?? null,
    releaseDate: data.release_date ?? data.first_air_date ?? null,
    tagline: data.tagline || null,
    runtime: data.runtime ?? data.episode_run_time?.[0] ?? null,
    genres: data.genres ?? [],
    cast,
    status: data.status ?? null,
    numberOfSeasons: data.number_of_seasons,
    numberOfEpisodes: data.number_of_episodes,
  }
}
