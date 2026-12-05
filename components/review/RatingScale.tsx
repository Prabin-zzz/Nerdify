'use client'

import { cn } from '@/utils/cn'

interface RatingMeterProps {
  value: number
  onChange?: (val: number) => void
  readonly?: boolean
  size?: 'sm' | 'md'
}

/**
 * Abstract segmented visual rating meter (1–10).
 * Intentionally avoids star icons so Nerdify's final rating symbol remains flexible.
 */
export default function RatingScale({
  value,
  onChange,
  readonly = false,
  size = 'md',
}: RatingMeterProps) {
  const segments = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className="flex items-center gap-1"
        role={readonly ? undefined : 'radiogroup'}
        aria-label="Nerdify community rating"
      >
        {segments.map((num) => {
          const active = num <= value
          const barHeight = size === 'sm' ? 'h-3.5 w-1.5' : 'h-5 w-2.5'

          if (readonly) {
            return (
              <span
                key={num}
                className={cn(
                  'rounded-sm transition-colors',
                  barHeight,
                  active
                    ? num >= 8
                      ? 'bg-accent shadow-[0_0_6px_rgba(101,214,138,0.4)]'
                      : num >= 5
                        ? 'bg-primary'
                        : 'bg-silver'
                    : 'bg-border'
                )}
              />
            )
          }

          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange?.(num)}
              aria-label={`Rate ${num} out of 10`}
              aria-checked={value === num}
              role="radio"
              className={cn(
                'rounded-sm transition-all duration-150 hover:scale-110',
                size === 'sm' ? 'h-4 w-2' : 'h-6 w-3',
                active
                  ? num >= 8
                    ? 'bg-accent shadow-[0_0_8px_rgba(101,214,138,0.45)]'
                    : num >= 5
                      ? 'bg-primary shadow-sm shadow-primary/40'
                      : 'bg-silver'
                  : 'bg-border hover:bg-border-hover'
              )}
            />
          )
        })}
      </div>

      <span className="font-mono text-xs font-semibold text-foreground">
        {value}
        <span className="text-foreground-muted">/10</span>
      </span>
    </div>
  )
}
