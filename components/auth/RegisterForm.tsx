'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function RegisterForm() {
  const router = useRouter()
  const [form, setForm] = useState({
    username: '',
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (
      !form.username.trim() ||
      !form.displayName.trim() ||
      !form.email.trim() ||
      !form.password
    ) {
      return setError('All fields are required')
    }

    if (form.password.length < 8) {
      return setError('Password must be at least 8 characters')
    }

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match')
    }

    try {
      setLoading(true)
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.username.trim(),
          displayName: form.displayName.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        const firstDetail = data.details
          ? Object.values(data.details as Record<string, string[]>).flat()[0]
          : null
        return setError(firstDetail || data.error || 'Registration failed')
      }

      router.replace('/feed')
      router.refresh()
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form method="POST" onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Input
        label="Username"
        name="username"
        type="text"
        autoComplete="username"
        placeholder="cooluser_123"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
        hint="3–30 characters. Letters, numbers and underscores only."
        required
      />

      <Input
        label="Display name"
        name="displayName"
        type="text"
        autoComplete="name"
        placeholder="Your Name"
        value={form.displayName}
        onChange={(e) => setForm({ ...form, displayName: e.target.value })}
        required
      />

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
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        hint="At least 8 characters."
        required
      />

      <Input
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={form.confirmPassword}
        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        required
      />

      <Button type="submit" disabled={loading} className="w-full" size="lg">
        {loading ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-foreground-muted">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-accent underline-offset-4 transition-colors hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}
