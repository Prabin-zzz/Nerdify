import { cn } from '@/utils/cn'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

const iconSizes = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-11 w-11',
}

const textSizes = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-3xl',
}

/** Reusable Nerdify brand logo (adapted from Wanderly's `components/ui/Logo.tsx` pattern). */
export default function Logo({
  size = 'md',
  showText = true,
  className,
}: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt="Nerdify logo"
        className={cn(
          'shrink-0 rounded-xl shadow-[0_0_14px_rgba(101,214,138,0.16)]',
          iconSizes[size]
        )}
      />
      {showText && (
        <span
          className={cn(
            'font-bold tracking-tight text-foreground',
            textSizes[size]
          )}
        >
          Nerdify
        </span>
      )}
    </span>
  )
}
