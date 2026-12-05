import { cn } from '@/utils/cn'

type BadgeVariant = 'default' | 'primary' | 'secondary' | 'warning'

const variantStyles: Record<BadgeVariant, string> = {
  default: 'border-border bg-surface-elevated text-silver',
  primary: 'border-primary/60 bg-deep-emerald/70 text-accent',
  secondary: 'border-border-hover bg-deep-emerald/45 text-silver',
  warning: 'border-amber-500/35 bg-amber-500/12 text-amber-300',
}

export default function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
