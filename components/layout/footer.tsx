'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/ui/logo'
import { subscribeToNewsletter } from '@/lib/actions/newsletter'

const SHOP_LINKS = [
  { label: 'Shop All', href: '/shop' },
  { label: 'Collections', href: '/collections' },
  { label: 'New Arrivals', href: '/shop?sort=newest' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

const CARE_LINKS = [
  { label: 'Shipping', href: '/shipping' },
  { label: 'Returns', href: '/returns' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')

  async function handleSubscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setStatus('error')
      setFeedback('Please enter a valid email address.')
      return
    }
    setStatus('loading')
    setFeedback('')
    const result = await subscribeToNewsletter(email)
    if (result.success) {
      setStatus('success')
      setFeedback('Subscribed to THRIFTKICKS dispatches.')
      setEmail('')
    } else {
      setStatus('error')
      setFeedback(result.error ?? 'Could not subscribe. Please try again.')
    }
  }

  return (
    <footer className="bg-solen-black text-solen-off-white border-t border-solen-charcoal/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="flex flex-col gap-4 md:col-span-4">
            <Logo size="md" variant="light" />
            <p className="font-editorial text-lg text-solen-off-white/75 italic leading-relaxed max-w-xs">
              Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-4 md:col-span-2">
            <h3 className="font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-off-white/50">
              Explore
            </h3>
            <nav className="flex flex-col gap-2.5" aria-label="Footer exploration">
              {SHOP_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-ui text-sm text-solen-off-white/75 hover:text-solen-off-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Client Care */}
          <div className="flex flex-col gap-4 md:col-span-2">
            <h3 className="font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-off-white/50">
              Client Care
            </h3>
            <nav className="flex flex-col gap-2.5" aria-label="Client care">
              {CARE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-ui text-sm text-solen-off-white/75 hover:text-solen-off-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Newsletter */}
          <div className="flex flex-col gap-4 md:col-span-4">
            <h3 className="font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-off-white/50">
              Dispatches
            </h3>
            <p className="font-ui text-sm text-solen-off-white/75 leading-relaxed">
              New silhouettes, seasonal releases, and private previews.
            </p>
            {status === 'success' ? (
              <p className="font-ui text-sm text-solen-stone">{feedback}</p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2 lg:flex-row" noValidate>
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="min-w-0 flex-1 h-10 rounded-[2px] border border-solen-off-white/25 bg-transparent px-3 font-ui text-sm text-solen-off-white placeholder:text-solen-off-white/40 focus:border-solen-off-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="h-10 shrink-0 rounded-[2px] border border-solen-off-white/60 bg-transparent px-4 font-ui text-xs uppercase tracking-[0.15em] text-solen-off-white hover:bg-solen-off-white hover:text-solen-black transition-colors disabled:opacity-50"
                >
                  {status === 'loading' ? 'Sending…' : 'Join'}
                </button>
              </form>
            )}
            {status === 'error' && feedback && (
              <p className="font-ui text-xs text-red-400" role="alert">
                {feedback}
              </p>
            )}
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-14 flex flex-col gap-4 border-t border-solen-off-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-ui text-xs text-solen-off-white/45">
            © 2026 THRIFTKICKS. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="font-ui text-xs text-solen-off-white/45 hover:text-solen-off-white/80 transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="font-ui text-xs text-solen-off-white/45 hover:text-solen-off-white/80 transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
