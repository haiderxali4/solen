'use client'

import React, { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Button } from '@/components/ui/button'
import { MOTION_DURATION, MOTION_EASE, prefersReducedMotion } from '@/lib/motion'

interface HeroSectionProps {
  featuredImageUrl?: string | null
  featuredProductSlug?: string | null
  featuredProductName?: string | null
}

export function HeroSection({
  featuredImageUrl,
  featuredProductSlug,
  featuredProductName,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const subRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const [imgError, setImgError] = useState(false)

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set([headlineRef.current, subRef.current, ctaRef.current], {
          opacity: 1,
          y: 0,
        })
        return
      }

      const tl = gsap.timeline({ defaults: { ease: MOTION_EASE.gsapOut } })
      tl.fromTo(headlineRef.current, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: MOTION_DURATION.showcase })
        .fromTo(subRef.current, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: MOTION_DURATION.slow }, '-=0.4')
        .fromTo(ctaRef.current, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: MOTION_DURATION.base }, '-=0.32')
    },
    { scope: containerRef }
  )

  return (
    <section
      ref={containerRef}
      className="relative bg-solen-off-white border-b border-solen-stone/30"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-24">
        {/* Editorial Statement */}
        <div className="lg:col-span-6 flex flex-col items-start">
          <span className="mb-5 font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
            THRIFTKICKS Footwear
          </span>

          <h1
            ref={headlineRef}
            className="font-editorial text-5xl font-light leading-[1.03] tracking-tight text-solen-black sm:text-6xl lg:text-7xl"
          >
            Defined by
            <br />
            Every Step.
          </h1>

          <p
            ref={subRef}
            className="mt-6 max-w-md font-ui text-sm leading-relaxed text-solen-charcoal sm:text-base"
          >
            Restrained silhouettes, considered proportions, and quiet confidence for everyday movement.
          </p>

          <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-4">
            <Button size="lg" asChild>
              <Link href="/shop">Shop Footwear</Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/collections">Collections</Link>
            </Button>
          </div>
        </div>

        {/* Dominant Product / Visual Frame */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-solen-white border border-solen-stone/25">
            {featuredImageUrl && !imgError ? (
              <Link
                href={featuredProductSlug ? `/product/${featuredProductSlug}` : '/shop'}
                className="group block h-full w-full"
                aria-label={featuredProductName ? `View ${featuredProductName}` : 'Explore THRIFTKICKS footwear'}
              >
                <Image
                  src={featuredImageUrl}
                  alt={featuredProductName ?? 'THRIFTKICKS featured footwear'}
                  fill
                  priority
                  onError={() => setImgError(true)}
                  className="object-contain p-8 transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </Link>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-10 text-center bg-solen-white">
                <span className="font-ui text-2xl sm:text-3xl font-semibold tracking-[0.24em] text-solen-black">
                  THRIFTKICKS
                </span>
                <span className="mt-3 font-ui text-[11px] uppercase tracking-[0.25em] text-solen-grey">
                  Autumn / Permanent Archive
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
