'use client'

import { useState } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function ForgotPasswordPage() {
  const [form, setForm] = useState({
    email: '',
    username: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.email.trim() || !form.username.trim() || !form.newPassword) {
      return setError('All fields are required')
    }
    if (form.newPassword.length < 8) {
      return setError('New password must be at least 8 characters')
    }
    if (form.newPassword !== form.confirmPassword) {
      return setError('Passwords do not match')
    }

    try {
      setLoading(true)
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.trim(),
          username: form.username.trim(),
          newPassword: form.newPassword,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        return setError(data.error || 'Could not reset password')
      }

      setSuccess(data.message || 'Password updated successfully.')
      setForm({ email: '', username: '', newPassword: '', confirmPassword: '' })
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Reset password</h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Verify your email and username to set a new password
        </p>
      </div>

      <form method="POST" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-lg border border-accent/30 bg-deep-emerald/60 px-4 py-3 text-sm text-accent"
          >
            {success}
          </div>
        )}

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        <Input
          label="Username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="cooluser_123"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />

        <Input
          label="New password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          hint="At least 8 characters."
          required
        />

        <Input
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          required
        />

        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {loading ? 'Updating password…' : 'Update password'}
        </Button>

        <p className="text-center text-sm text-foreground-muted">
          Remembered your password?{' '}
          <Link
            href="/login"
            className="text-accent underline-offset-4 transition-colors hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </form>
    </>
  )
}
