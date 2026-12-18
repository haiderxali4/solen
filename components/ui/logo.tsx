'use client'

import { cn } from '@/lib/utils/cn'

type LogoSize = 'sm' | 'md' | 'lg'
type LogoVariant = 'dark' | 'light'

interface LogoProps {
  size?: LogoSize
  className?: string
  variant?: LogoVariant
  markOnly?: boolean
}

const sizeMap: Record<LogoSize, { width: number; height: number; markSize: number }> = {
  sm: { width: 146, height: 24, markSize: 22 },
  md: { width: 184, height: 30, markSize: 28 },
  lg: { width: 228, height: 36, markSize: 34 },
}

/**
 * Standalone geometric TK monogram mark for compact headers, badges, and loading states.
 */
export function LogoMark({
  size = 'md',
  className,
  variant = 'dark',
}: Omit<LogoProps, 'markOnly'>) {
  const { markSize } = sizeMap[size]
  const bg = variant === 'dark' ? '#0A0A0A' : '#F7F5F2'
  const fg = variant === 'dark' ? '#F7F5F2' : '#0A0A0A'

  return (
    <svg
      width={markSize}
      height={markSize}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('inline-block shrink-0', className)}
      aria-label="THRIFTKICKS"
      role="img"
    >
      <rect width="32" height="32" rx="2" fill={bg} />
      <path
        d="M6.5 8.5H16.5V11H12.75V23.5H10.25V11H6.5V8.5Z"
        fill={fg}
      />
      <path
        d="M18 8.5H20.5V15.2L25.8 8.5H28.8L22.6 16L29 23.5H25.8L20.5 16.9V23.5H18V8.5Z"
        fill={fg}
      />
    </svg>
  )
}

/**
 * Primary THRIFTKICKS brand lockup: architectural TK monogram + wide-tracked streetwear wordmark.
 */
export function Logo({
  size = 'md',
  className,
  variant = 'dark',
  markOnly = false,
}: LogoProps) {
  if (markOnly) {
    return <LogoMark size={size} className={className} variant={variant} />
  }

  const { width, height } = sizeMap[size]
  const bg = variant === 'dark' ? '#0A0A0A' : '#F7F5F2'
  const fg = variant === 'dark' ? '#F7F5F2' : '#0A0A0A'
  const textFill = variant === 'dark' ? '#0A0A0A' : '#F7F5F2'

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 220 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('inline-block shrink-0', className)}
      aria-label="THRIFTKICKS"
      role="img"
    >
      {/* TK Monogram */}
      <rect x="0" y="2" width="32" height="32" rx="2" fill={bg} />
      <path
        d="M6.5 10.5H16.5V12.8H12.75V25.5H10.25V12.8H6.5V10.5Z"
        fill={fg}
      />
      <path
        d="M18 10.5H20.5V17.2L25.8 10.5H28.8L22.6 18L29 25.5H25.8L20.5 18.9V25.5H18V10.5Z"
        fill={fg}
      />
      {/* THRIFTKICKS Wordmark */}
      <text
        x="44"
        y="23"
        fill={textFill}
        fontFamily="var(--font-ui), Inter, system-ui, sans-serif"
        fontSize="14"
        fontWeight="600"
        letterSpacing="4.2"
      >
        THRIFTKICKS
      </text>
    </svg>
  )
}
