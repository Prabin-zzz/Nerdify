import type { Metadata } from 'next'
import Logo from '@/components/ui/Logo'

export const metadata: Metadata = {
  title: 'Sign in',
}

/** Minimal centered shell for login and register pages. No sidebar. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {/* Brand mark */}
        <div className="mb-8 text-center">
          <Logo size="lg" className="justify-center" />
          <p className="mt-2 text-sm text-foreground-secondary">
            Your honest film community
          </p>
        </div>

        {/* Auth card */}
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-2xl shadow-black/70 ring-1 ring-accent/10">
          {children}
        </div>
      </div>
    </div>
  )
}
