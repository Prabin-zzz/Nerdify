import type { Metadata } from 'next'
import LoginForm from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Sign in',
}

export default function LoginPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Welcome back</h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Sign in to your Nerdify account
        </p>
      </div>
      <LoginForm />
    </>
  )
}
