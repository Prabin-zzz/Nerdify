'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Edit3, Camera, Loader2 } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import { formatCount } from '@/utils/formatNumber'
import type { PublicUser } from '@/types/user'

interface ProfileHeaderProps {
  profile: PublicUser
  isOwnProfile: boolean
  initialFollowing: boolean
  reviewCount: number
}

export default function ProfileHeader({
  profile: initialProfile,
  isOwnProfile,
  initialFollowing,
  reviewCount,
}: ProfileHeaderProps) {
  const router = useRouter()
  const [profile, setProfile] = useState(initialProfile)
  const [following, setFollowing] = useState(initialFollowing)
  const [toggling, setToggling] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [bio, setBio] = useState(profile.bio)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  async function handleToggleFollow() {
    if (toggling) return
    setToggling(true)
    const next = !following
    setFollowing(next)
    setProfile((p) => ({
      ...p,
      followerCount: Math.max(0, p.followerCount + (next ? 1 : -1)),
    }))

    try {
      const res = await fetch(`/api/users/${profile._id}/follow`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = await res.json()
        setFollowing(data.following)
      }
    } finally {
      setToggling(false)
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    setEditError(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        setEditError(data.error ?? 'Failed to upload avatar')
        return
      }
      setAvatarUrl(data.url)
    } catch {
      setEditError('Avatar upload failed')
    } finally {
      setUploadingAvatar(false)
      if (avatarInputRef.current) avatarInputRef.current.value = ''
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    if (saving || uploadingAvatar) return
    setSaving(true)
    setEditError(null)

    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, bio, avatarUrl }),
      })
      const data = await res.json()
      if (!res.ok) {
        setEditError(data.error ?? 'Failed to update profile')
        return
      }
      setProfile(data.user)
      setEditOpen(false)
      router.refresh()
    } catch {
      setEditError('Network error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar src={profile.avatarUrl} name={profile.displayName} size="xl" />
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-foreground">
                {profile.displayName}
              </h1>
              <p className="text-sm text-foreground-muted">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-foreground-secondary">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {isOwnProfile ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Edit3 size={14} />
              Edit profile
            </Button>
          ) : (
            <Button
              type="button"
              variant={following ? 'secondary' : 'primary'}
              size="sm"
              disabled={toggling}
              onClick={handleToggleFollow}
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-6 border-t border-border/70 pt-4 text-sm">
          <div>
            <span className="font-semibold text-foreground">
              {formatCount(profile.followerCount)}
            </span>{' '}
            <span className="text-foreground-muted">Followers</span>
          </div>
          <div>
            <span className="font-semibold text-foreground">
              {formatCount(profile.followingCount)}
            </span>{' '}
            <span className="text-foreground-muted">Following</span>
          </div>
          <div>
            <span className="font-semibold text-foreground">
              {formatCount(profile.postCount)}
            </span>{' '}
            <span className="text-foreground-muted">Posts</span>
          </div>
          <div>
            <span className="font-semibold text-foreground">
              {formatCount(reviewCount)}
            </span>{' '}
            <span className="text-foreground-muted">Reviews</span>
          </div>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar src={avatarUrl} name={displayName || profile.displayName} size="lg" />
            <div className="flex items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
              >
                {uploadingAvatar ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Camera size={14} />
                )}
                {uploadingAvatar ? 'Uploading…' : 'Change avatar'}
              </Button>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAvatarUrl(null)}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>

          <Input
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={50}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground-secondary">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Tell the community what genres or directors you love…"
              className="w-full resize-none rounded-lg border border-border bg-surface-elevated p-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
            />
          </div>

          {editError && <p className="text-xs text-error">{editError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
