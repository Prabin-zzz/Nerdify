import { cn } from '@/utils/cn'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

const iconSizes = {
  sm: { className: 'h-7 w-7', px: 28 },
  md: { className: 'h-8 w-8', px: 32 },
  lg: { className: 'h-11 w-11', px: 44 },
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
  const { className: iconClass, px } = iconSizes[size]

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {/* Plain <img> is used instead of next/image because vector SVGs scale losslessly without image optimization. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt="Nerdify logo"
        width={px}
        height={px}
        className={cn(
          'shrink-0 rounded-[25%] shadow-[0_0_14px_rgba(101,214,138,0.16)]',
          iconClass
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
