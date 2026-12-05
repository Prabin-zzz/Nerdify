'use client'

import { useState } from 'react'
import { Eye, EyeOff, AlertTriangle } from 'lucide-react'

interface SpoilerWrapperProps {
  isSpoiler: boolean
  children: React.ReactNode
}

/**
 * Hides spoiler content behind a blur overlay until the user explicitly reveals it.
 */
export default function SpoilerWrapper({ isSpoiler, children }: SpoilerWrapperProps) {
  const [revealed, setRevealed] = useState(false)

  if (!isSpoiler) {
    return <>{children}</>
  }

  return (
    <div className="relative rounded-xl border border-amber-500/20 bg-surface-elevated/40 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
          <AlertTriangle size={12} />
          Spoiler
        </span>
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-medium text-foreground-secondary transition-colors hover:text-foreground"
        >
          {revealed ? (
            <>
              <EyeOff size={13} /> Hide
            </>
          ) : (
            <>
              <Eye size={13} /> Reveal
            </>
          )}
        </button>
      </div>

      <div className={revealed ? 'transition-all duration-200' : 'select-none blur-md transition-all duration-200 pointer-events-none'}>
        {children}
      </div>

      {!revealed && (
        <div className="absolute inset-x-0 bottom-0 top-8 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="rounded-lg border border-border bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-lg transition-colors hover:border-primary/50 hover:bg-surface-hover"
          >
            Click to reveal spoiler
          </button>
        </div>
      )}
    </div>
  )
}
