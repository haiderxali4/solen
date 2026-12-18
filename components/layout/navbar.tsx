'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { Logo } from '@/components/ui/logo'
import { useCart } from '@/lib/store/cart-context'
import { MobileDrawer } from './mobile-drawer'
import { CartDrawer } from '@/components/store/cart-drawer'

const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/collections' },
  { label: 'New Arrivals', href: '/shop?sort=newest' },
  { label: 'About', href: '/about' },
]

export function Navbar() {
  const { itemCount } = useCart()
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const displayCount = mounted ? itemCount : 0
  const pathname = usePathname()
  const router = useRouter()
  const [scrolled, setScrolled] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [cartOpen, setCartOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => {
    function onOpenCart() {
      setCartOpen(true)
    }
    window.addEventListener('thriftkicks:open-cart', onOpenCart)
    return () => window.removeEventListener('thriftkicks:open-cart', onOpenCart)
  }, [])

  React.useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus()
    }
  }, [searchOpen])

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [searchOpen])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setSearchOpen(false)
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      router.push('/shop')
    }
  }

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 h-16 bg-solen-off-white/95 backdrop-blur-md transition-all duration-200 border-b',
          scrolled ? 'border-solen-stone/30' : 'border-transparent'
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Left — mobile menu button + THRIFTKICKS wordmark */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="lg:hidden -ml-2 p-2 text-solen-black hover:text-solen-charcoal transition-colors duration-[180ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <Link
              href="/"
              aria-label="THRIFTKICKS home"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
            >
              <Logo size="sm" variant="dark" />
            </Link>
          </div>

          {/* Center — desktop nav links */}
          <nav className="hidden lg:flex items-center gap-10" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const baseHref = link.href.split('?')[0]
              const isActive =
                link.href === '/shop?sort=newest'
                  ? false
                  : pathname === baseHref || (baseHref !== '/' && pathname.startsWith(baseHref + '/'))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'font-ui text-xs uppercase tracking-[0.16em] transition-colors py-1 border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black',
                    isActive
                      ? 'border-solen-black text-solen-black font-medium'
                      : 'border-transparent text-solen-charcoal hover:text-solen-black'
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Right — Search, Account, Bag */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 text-solen-black hover:text-solen-charcoal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label="Toggle search"
              aria-expanded={searchOpen}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M12.5 12.5L16 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>

            <Link
              href="/account"
              className="hidden sm:inline-flex p-2 text-solen-black hover:text-solen-charcoal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label="Account"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="9" cy="6" r="3.25" stroke="currentColor" strokeWidth="1.4" />
                <path d="M2.5 16c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 p-2 text-solen-black hover:text-solen-charcoal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label={`Shopping bag${displayCount > 0 ? `, ${displayCount} item${displayCount !== 1 ? 's' : ''}` : ''}`}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M3.5 6h11l1 9.5H2.5L3.5 6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M6.25 6V4.75a2.75 2.75 0 0 1 5.5 0V6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <span className="hidden md:inline font-ui text-xs uppercase tracking-[0.14em]">
                Bag{displayCount > 0 ? ` (${displayCount})` : ''}
              </span>
              {displayCount > 0 && (
                <span className="md:hidden absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-solen-black px-1 font-ui text-[10px] font-medium text-solen-off-white">
                  {displayCount > 99 ? '99+' : displayCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Inline Search Bar */}
        {searchOpen && (
          <div className="tk-dropdown border-b border-solen-stone/30 bg-solen-off-white px-4 py-4 sm:px-6 lg:px-10">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-3">
              <label htmlFor="navbar-search" className="sr-only">
                Search footwear
              </label>
              <input
                id="navbar-search"
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silhouettes, materials, or collections…"
                className="flex-1 border-b border-solen-charcoal/30 bg-transparent py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey focus:border-solen-black focus:outline-none"
              />
              <button
                type="submit"
                className="font-ui text-xs uppercase tracking-[0.16em] text-solen-black hover:text-solen-charcoal px-3 py-2"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="font-ui text-xs uppercase tracking-[0.16em] text-solen-grey hover:text-solen-black px-2 py-2"
                aria-label="Close search"
              >
                Close
              </button>
            </form>
          </div>
        )}
      </header>

      <MobileDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onOpenBag={() => {
          setDrawerOpen(false)
          setCartOpen(true)
        }}
      />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  )
}
