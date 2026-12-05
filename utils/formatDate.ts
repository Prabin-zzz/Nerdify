/**
 * Format a date into a relative time string (e.g. "3h ago") or
 * an absolute date for older content.
 */
export function formatRelativeTime(date: Date | string): string {
  const d     = typeof date === 'string' ? new Date(date) : date
  const now   = Date.now()
  const diff  = now - d.getTime()
  const secs  = Math.floor(diff / 1_000)
  const mins  = Math.floor(secs  / 60)
  const hours = Math.floor(mins  / 60)
  const days  = Math.floor(hours / 24)

  if (secs  < 60)  return 'just now'
  if (mins  < 60)  return `${mins}m ago`
  if (hours < 24)  return `${hours}h ago`
  if (days  < 7)   return `${days}d ago`

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
