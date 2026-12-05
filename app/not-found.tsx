import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <p className="font-mono text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">Page not found</h1>
      <p className="mt-1 text-sm text-foreground-muted">
        The scene you&apos;re looking for isn&apos;t in this cut.
      </p>
      <Link
        href="/feed"
        className="mt-6 rounded-lg border border-accent/25 bg-primary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary-hover"
      >
        Back to Nerdify
      </Link>
    </div>
  )
}
