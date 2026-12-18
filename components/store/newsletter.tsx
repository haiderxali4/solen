'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { subscribeToNewsletter } from '@/lib/actions/newsletter'

export function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('loading')

    const result = await subscribeToNewsletter(email)

    if (result.success) {
      setStatus('success')
      setMessage("You're subscribed. Welcome to THRIFTKICKS.")
      setEmail('')
    } else {
      setStatus('error')
      setMessage(result.error ?? 'Something went wrong.')
    }
  }

  return (
    <section className="bg-solen-black py-20 px-6">
      <div className="mx-auto max-w-xl text-center">
        <h2
          style={{ fontFamily: 'var(--font-editorial)' }}
          className="mb-4 text-4xl font-light text-solen-off-white"
        >
          Stay in the Know
        </h2>
        <p
          style={{ fontFamily: 'var(--font-ui)' }}
          className="mb-8 text-sm text-solen-grey"
        >
          New drops, craft stories, and exclusive offers — delivered occasionally.
        </p>

        {status === 'success' ? (
          <p
            style={{ fontFamily: 'var(--font-ui)' }}
            className="text-sm text-solen-stone"
          >
            {message}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{ fontFamily: 'var(--font-ui)' }}
              className="flex-1 rounded-sm border border-solen-charcoal bg-transparent px-4 py-3 text-sm text-solen-off-white placeholder:text-solen-grey focus:border-solen-stone focus:outline-none"
            />
            <Button
              type="submit"
              disabled={status === 'loading'}
              className="whitespace-nowrap"
            >
              {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
            </Button>
          </form>
        )}

        {status === 'error' && (
          <p
            style={{ fontFamily: 'var(--font-ui)' }}
            className="mt-3 text-xs text-red-400"
          >
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
