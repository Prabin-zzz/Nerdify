'use client'

import { useState, useRef } from 'react'
import { ImagePlus, Film, AlertTriangle, X, Sparkles, Loader2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { useAuth } from '@/context/AuthContext'
import type { PostItem } from '@/types/post'
import type { TmdbMediaSummary } from '@/types/tmdb'

interface PendingMedia {
  id: string
  previewUrl: string
  file?: File
  remoteUrl?: string
  isGif: boolean
}

interface PostComposerProps {
  onCreated?: (post: PostItem) => void
  defaultMedia?: {
    tmdbId: number
    tmdbType: 'movie' | 'tv'
    tmdbTitle: string
    tmdbPosterPath: string | null
  }
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

export default function PostComposer({ onCreated, defaultMedia }: PostComposerProps) {
  const { user } = useAuth()
  const imageInputRef = useRef<HTMLInputElement>(null)
  const gifInputRef = useRef<HTMLInputElement>(null)

  const [body, setBody] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [pendingMedia, setPendingMedia] = useState<PendingMedia[]>([])
  const [gifInputOpen, setGifInputOpen] = useState(false)
  const [gifUrl, setGifUrl] = useState('')

  const [taggedMedia, setTaggedMedia] = useState(defaultMedia ?? null)
  const [tmdbSearchOpen, setTmdbSearchOpen] = useState(false)
  const [tmdbQuery, setTmdbQuery] = useState('')
  const [tmdbResults, setTmdbResults] = useState<TmdbMediaSummary[]>([])
  const [searchingTmdb, setSearchingTmdb] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Stage selected files locally for instant preview (adapted from Wanderly's ImageUploader pattern).
  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return

    setError(null)
    const remainingSlots = 4 - pendingMedia.length
    if (remainingSlots <= 0) {
      setError('You can attach up to 4 media items per post.')
      return
    }

    const nextItems: PendingMedia[] = []
    for (const file of files.slice(0, remainingSlots)) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setError('Unsupported file type. Use JPG, PNG, WEBP, or GIF.')
        continue
      }
      if (file.size > 8 * 1024 * 1024) {
        setError('Each file must be under 8 MB.')
        continue
      }
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        previewUrl: URL.createObjectURL(file),
        file,
        isGif: file.type === 'image/gif',
      })
    }

    if (nextItems.length > 0) {
      setPendingMedia((prev) => [...prev, ...nextItems])
    }
  }

  function handleRemoveMedia(id: string) {
    setPendingMedia((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.file) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  function handleAddGifUrl() {
    const trimmed = gifUrl.trim()
    if (!trimmed) return
    if (pendingMedia.length >= 4) {
      setError('You can attach up to 4 media items per post.')
      return
    }
    try {
      new URL(trimmed)
      setPendingMedia((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          previewUrl: trimmed,
          remoteUrl: trimmed,
          isGif: true,
        },
      ])
      setGifUrl('')
      setGifInputOpen(false)
      setError(null)
    } catch {
      setError('Enter a valid GIF URL')
    }
  }

  async function handleTmdbSearch(q: string) {
    setTmdbQuery(q)
    if (!q.trim()) {
      setTmdbResults([])
      return
    }
    setSearchingTmdb(true)
    try {
      const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setTmdbResults(data.results ?? [])
    } finally {
      setSearchingTmdb(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if ((!body.trim() && pendingMedia.length === 0) || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      // 1. Upload any staged local files to Cloudinary when Post is clicked
      const uploadedUrls: string[] = []
      let hasGif = false

      for (const item of pendingMedia) {
        if (item.isGif) hasGif = true

        if (item.remoteUrl) {
          uploadedUrls.push(item.remoteUrl)
          continue
        }

        if (item.file) {
          const fd = new FormData()
          fd.append('file', item.file)
          const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd })
          const uploadData = await uploadRes.json()
          if (!uploadRes.ok || !uploadData.url) {
            setError(uploadData.error ?? 'Failed to upload media to Cloudinary')
            return
          }
          if (uploadData.isGif) hasGif = true
          uploadedUrls.push(uploadData.url)
        }
      }

      // 2. Save post + Cloudinary URLs in MongoDB
      const derivedType =
        uploadedUrls.length === 0 ? 'text' : hasGif ? 'gif' : 'image'

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: derivedType,
          body: body.trim(),
          mediaUrls: uploadedUrls,
          isSpoiler,
          tmdbId: taggedMedia?.tmdbId ?? null,
          tmdbType: taggedMedia?.tmdbType ?? null,
          tmdbTitle: taggedMedia?.tmdbTitle ?? null,
          tmdbPosterPath: taggedMedia?.tmdbPosterPath ?? null,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        const detailMsg = data.details
          ? Object.values(data.details as Record<string, string[]>).flat()[0]
          : null
        setError(detailMsg ?? data.error ?? 'Could not publish post')
        return
      }
      if (!data.post) {
        setError('Unexpected server response. Please refresh.')
        return
      }

      // 3. Reset form and revoke local preview object URLs
      for (const item of pendingMedia) {
        if (item.file) URL.revokeObjectURL(item.previewUrl)
      }
      setBody('')
      setPendingMedia([])
      setIsSpoiler(false)
      if (!defaultMedia) setTaggedMedia(null)
      onCreated?.(data.post)
    } catch {
      setError('Network error while publishing post')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex gap-3">
        <Avatar
          src={user?.avatarUrl}
          name={user?.displayName ?? 'User'}
          size="md"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share an honest take on a film or series…"
            rows={3}
            maxLength={2000}
            className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-foreground-muted focus:outline-none"
          />

          {/* Tagged Movie / TV Pill */}
          {taggedMedia && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-primary/50 bg-deep-emerald/60 px-2.5 py-1 text-xs text-accent">
              <Film size={13} />
              <span className="font-medium">{taggedMedia.tmdbTitle}</span>
              <span className="uppercase opacity-70">{taggedMedia.tmdbType}</span>
              {!defaultMedia && (
                <button
                  type="button"
                  onClick={() => setTaggedMedia(null)}
                  className="ml-1 rounded p-0.5 hover:bg-primary/20"
                  aria-label="Remove media tag"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* Media Previews */}
          {pendingMedia.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {pendingMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-xl border border-border bg-surface-elevated"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt="Attachment preview"
                    className="max-h-48 w-full object-cover"
                  />
                  {item.isGif && (
                    <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-accent">
                      GIF
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(item.id)}
                    disabled={submitting}
                    className="absolute right-2 top-2 rounded-full bg-black/75 p-1 text-white hover:bg-black disabled:opacity-40"
                    aria-label="Remove media"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* GIF File or URL input */}
          {gifInputOpen && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-elevated p-2">
              <input
                type="url"
                value={gifUrl}
                onChange={(e) => setGifUrl(e.target.value)}
                placeholder="Paste a GIF URL (https://...) or pick a file"
                className="min-w-[180px] flex-1 bg-transparent px-2 text-xs text-foreground placeholder:text-foreground-muted focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => gifInputRef.current?.click()}
              >
                Choose GIF
              </Button>
              <Button type="button" size="sm" onClick={handleAddGifUrl}>
                Add URL
              </Button>
            </div>
          )}

          {/* TMDB Tag Search */}
          {tmdbSearchOpen && (
            <div className="space-y-2 rounded-xl border border-border bg-surface-elevated p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tmdbQuery}
                  onChange={(e) => handleTmdbSearch(e.target.value)}
                  placeholder="Search a movie or TV show to tag…"
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-foreground-muted focus:outline-none"
                />
                {searchingTmdb && (
                  <Loader2 size={14} className="animate-spin text-foreground-muted" />
                )}
                <button
                  type="button"
                  onClick={() => setTmdbSearchOpen(false)}
                  className="text-foreground-muted hover:text-foreground"
                >
                  <X size={14} />
                </button>
              </div>

              {tmdbResults.length > 0 && (
                <div className="max-h-44 space-y-1 overflow-y-auto pt-1">
                  {tmdbResults.slice(0, 6).map((item) => (
                    <button
                      key={`${item.mediaType}-${item.id}`}
                      type="button"
                      onClick={() => {
                        setTaggedMedia({
                          tmdbId: item.id,
                          tmdbType: item.mediaType,
                          tmdbTitle: item.title,
                          tmdbPosterPath: item.posterPath,
                        })
                        setTmdbSearchOpen(false)
                        setTmdbQuery('')
                        setTmdbResults([])
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-surface-hover"
                    >
                      <span className="truncate font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="ml-2 shrink-0 text-[10px] uppercase text-foreground-muted">
                        {item.mediaType}
                        {item.releaseDate ? ` · ${item.releaseDate.slice(0, 4)}` : ''}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && <p className="text-xs text-error">{error}</p>}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-1">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <input
                ref={gifInputRef}
                type="file"
                accept="image/gif"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={submitting || pendingMedia.length >= 4}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
              >
                <ImagePlus size={15} />
                Photo
              </button>

              <button
                type="button"
                onClick={() => setGifInputOpen((v) => !v)}
                disabled={submitting || pendingMedia.length >= 4}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
              >
                <Sparkles size={15} />
                GIF
              </button>

              {!defaultMedia && (
                <button
                  type="button"
                  onClick={() => setTmdbSearchOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  <Film size={15} />
                  Tag Title
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsSpoiler((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isSpoiler
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'text-foreground-secondary hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                <AlertTriangle size={14} />
                Spoiler
              </button>
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={(!body.trim() && pendingMedia.length === 0) || submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Posting…
                </>
              ) : (
                'Post'
              )}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
