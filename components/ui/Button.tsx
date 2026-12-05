import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variants: Record<Variant, string> = {
  primary:   'bg-gradient-to-br from-primary via-primary to-deep-emerald text-foreground border border-accent/25 shadow-md shadow-black/50 hover:from-primary-hover hover:to-primary hover:border-accent/50 hover:shadow-[0_0_18px_rgba(101,214,138,0.18)] active:scale-[0.98]',
  secondary: 'bg-gradient-to-b from-surface-elevated to-surface border border-border text-silver hover:border-border-hover hover:text-foreground active:scale-[0.98]',
  ghost:     'text-foreground-secondary hover:bg-surface-hover hover:text-foreground',
  danger:    'bg-error/15 border border-error/40 text-error hover:bg-error/25 active:scale-[0.98]',
}

const sizes: Record<Size, string> = {
  sm: 'h-8  px-3   text-xs',
  md: 'h-10 px-4   text-sm',
  lg: 'h-12 px-6   text-base',
}

/**
 * Primary interactive element. Works in both Server and Client Components —
 * add onClick handlers in a parent Client Component.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium',
        'transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
