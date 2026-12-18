'use client'

import * as React from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { Logo } from '@/components/ui/logo'
import { useCart } from '@/lib/store/cart-context'

const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/collections' },
  { label: 'New Arrivals', href: '/shop?sort=newest' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

interface MobileDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenBag?: () => void
}

export function MobileDrawer({ open, onOpenChange, onOpenBag }: MobileDrawerProps) {
  const router = useRouter()
  const { itemCount } = useCart()
  const [query, setQuery] = React.useState('')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    onOpenChange(false)
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-solen-black/40 backdrop-blur-sm',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        />
        <RadixDialog.Content
          className={cn(
            'fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col bg-solen-off-white p-6 shadow-xl',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
            'duration-200'
          )}
          aria-describedby={undefined}
        >
          <RadixDialog.Title className="sr-only">Navigation Menu</RadixDialog.Title>
          <div className="flex items-center justify-between mb-8">
            <Logo size="sm" variant="dark" />
            <RadixDialog.Close
              className="rounded p-1.5 text-solen-charcoal hover:text-solen-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label="Close navigation menu"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </RadixDialog.Close>
          </div>

          <form onSubmit={handleSearch} className="mb-8">
            <label htmlFor="mobile-drawer-search" className="sr-only">
              Search footwear
            </label>
            <div className="flex items-center border-b border-solen-stone/60 pb-2">
              <input
                id="mobile-drawer-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-full bg-transparent font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none"
              />
              <button
                type="submit"
                className="font-ui text-xs uppercase tracking-widest text-solen-charcoal hover:text-solen-black"
              >
                Go
              </button>
            </div>
          </form>

          <nav className="flex flex-col gap-1 mb-8" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => onOpenChange(false)}
                className="font-editorial text-2xl font-light text-solen-black py-2.5 border-b border-solen-stone/30 hover:text-solen-charcoal transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-3 border-t border-solen-stone/30 pt-6">
            <Link
              href="/account"
              onClick={() => onOpenChange(false)}
              className="font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal py-1.5 hover:text-solen-black transition-colors"
            >
              Account
            </Link>
            {onOpenBag ? (
              <button
                type="button"
                onClick={onOpenBag}
                className="text-left font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal py-1.5 hover:text-solen-black transition-colors"
              >
                Shopping Bag {itemCount > 0 ? `(${itemCount})` : ''}
              </button>
            ) : (
              <Link
                href="/cart"
                onClick={() => onOpenChange(false)}
                className="font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal py-1.5 hover:text-solen-black transition-colors"
              >
                Shopping Bag {itemCount > 0 ? `(${itemCount})` : ''}
              </Link>
            )}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
