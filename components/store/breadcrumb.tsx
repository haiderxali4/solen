import React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils/cn'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      style={{ fontFamily: 'var(--font-ui)' }}
      className={cn('flex items-center gap-2 text-xs text-solen-grey', className)}
    >
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="select-none">/</span>}
          {item.href ? (
            <Link
              href={item.href}
              className="transition-colors hover:text-solen-black"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-solen-black">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}
