'use client'

import { cn } from '@/lib/utils/cn'

type LogoSize = 'sm' | 'md' | 'lg'
type LogoVariant = 'dark' | 'light'

interface LogoProps {
  size?: LogoSize
  className?: string
  variant?: LogoVariant
}

const sizeMap: Record<LogoSize, { width: number; height: number }> = {
  sm: { width: 72, height: 20 },
  md: { width: 100, height: 28 },
  lg: { width: 140, height: 38 },
}

export function Logo({ size = 'md', className, variant = 'dark' }: LogoProps) {
  const { width, height } = sizeMap[size]
  const fill = variant === 'dark' ? '#0A0A0A' : '#F7F5F2'

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('inline-block', className)}
      aria-label="SOLĒN"
      role="img"
    >
      {/* S */}
      <path
        d="M6 27.5C8.5 29.5 11.5 30.5 14 30.5C17.5 30.5 20 28.8 20 26C20 23.5 18.2 22.2 14.5 20.8L11.5 19.7C7.5 18.2 5 15.8 5 12C5 7.5 8.8 4.5 14.5 4.5C17.5 4.5 20.2 5.3 22.5 6.8L20.8 10C18.8 8.8 16.7 8.2 14.5 8.2C11.3 8.2 9.2 9.7 9.2 12.2C9.2 14.5 10.8 15.7 14.2 17L17.2 18.1C21.5 19.7 24.2 22 24.2 26.2C24.2 31.2 20.2 34.2 14 34.2C10.5 34.2 7 33 4.5 31.2L6 27.5Z"
        fill={fill}
      />
      {/* O */}
      <path
        d="M36.5 4.5C44.5 4.5 50 10.2 50 19.2C50 28.2 44.5 34.2 36.5 34.2C28.5 34.2 23 28.2 23 19.2C23 10.2 28.5 4.5 36.5 4.5ZM36.5 8.2C31 8.2 27.5 12.8 27.5 19.2C27.5 25.5 31 30.5 36.5 30.5C42 30.5 45.5 25.5 45.5 19.2C45.5 12.8 42 8.2 36.5 8.2Z"
        fill={fill}
      />
      {/* L */}
      <path d="M54 5H58.2V30.2H72V34H54V5Z" fill={fill} />
      {/* Ē (E with macron) */}
      <path
        d="M75 5H95V8.8H79.2V17H93V20.8H79.2V30.2H95.5V34H75V5Z"
        fill={fill}
      />
      {/* macron over E */}
      <rect x="77" y="1" width="16" height="2" rx="1" fill={fill} />
      {/* N */}
      <path
        d="M99 5H103.5L117 26.5V5H121V34H116.8L103 12V34H99V5Z"
        fill={fill}
      />
    </svg>
  )
}
