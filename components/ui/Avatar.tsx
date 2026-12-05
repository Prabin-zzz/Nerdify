import { cn } from '@/utils/cn'
import { getUserInitials } from '@/utils/initials'

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

const sizeMap: Record<AvatarSize, string> = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-2xl',
}

interface AvatarProps {
  src: string | null | undefined
  name: string
  size?: AvatarSize
  className?: string
}

export default function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const initials = getUserInitials(name)

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={cn(
          'shrink-0 rounded-full border border-border object-cover bg-surface-elevated',
          sizeMap[size],
          className
        )}
      />
    )
  }

  return (
    <div
      aria-label={name}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-primary/50 bg-deep-emerald/80 font-semibold text-accent',
        sizeMap[size],
        className
      )}
    >
      {initials}
    </div>
  )
}
