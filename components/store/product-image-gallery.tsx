'use client'

import React, { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import * as Dialog from '@radix-ui/react-dialog'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { cn } from '@/lib/utils/cn'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

interface ProductImageGalleryProps {
  images: ProductImage[]
  productName: string
}

export function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const sortedImages = React.useMemo(
    () =>
      [...images].sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1
        if (!a.is_primary && b.is_primary) return 1
        return a.sort_order - b.sort_order
      }),
    [images]
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({})
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({})
  const mainImgRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)

  const goTo = useCallback(
    (index: number) => {
      if (sortedImages.length === 0) return
      const next = (index + sortedImages.length) % sortedImages.length
      setActiveIndex(next)
    },
    [sortedImages.length]
  )

  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo])
  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo])

  useGSAP(
    () => {
      if (!mainImgRef.current) return
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (prefersReduced) {
        gsap.set(mainImgRef.current, { opacity: 1, scale: 1 })
        return
      }

      gsap.fromTo(
        mainImgRef.current,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }
      )
    },
    { dependencies: [activeIndex] }
  )

  function handleKeyDown(e: React.KeyboardEvent) {
    if (sortedImages.length <= 1) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goNext()
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || sortedImages.length <= 1) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev()
      else goNext()
    }
  }

  if (sortedImages.length === 0) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-solen-white border border-solen-stone/25">
        <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="font-editorial text-3xl font-light tracking-wide text-solen-charcoal">
            {productName}
          </span>
          <span className="font-ui text-xs uppercase tracking-[0.2em] text-solen-grey">
            Photography Pending
          </span>
        </div>
      </div>
    )
  }

  const active = sortedImages[activeIndex] ?? sortedImages[0]
  const activeFailed = failedIds[active.id]
  const activeLoaded = loadedIds[active.id]

  return (
    <div
      className="flex flex-col gap-4 lg:flex-row-reverse lg:gap-5"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label={`${productName} image gallery`}
    >
      {/* Main Studio Frame */}
      <div
        className="group relative flex-1 aspect-[4/3] w-full overflow-hidden bg-solen-white border border-solen-stone/20"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {!activeLoaded && !activeFailed && (
          <div className="absolute inset-0 animate-pulse bg-solen-off-white/70" aria-hidden="true" />
        )}

        <div ref={mainImgRef} className="relative h-full w-full">
          {activeFailed ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
              <span className="font-editorial text-2xl font-light text-solen-charcoal">
                {productName}
              </span>
              <span className="font-ui text-xs uppercase tracking-[0.18em] text-solen-grey">
                Image unavailable
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="relative block h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-solen-black"
              aria-label={`Enlarge ${active.alt_text ?? productName}`}
            >
              <Image
                src={active.url}
                alt={active.alt_text ?? productName}
                fill
                priority
                onLoad={() => setLoadedIds((prev) => ({ ...prev, [active.id]: true }))}
                onError={() => setFailedIds((prev) => ({ ...prev, [active.id]: true }))}
                className="object-contain p-6 sm:p-10 transition-transform duration-500 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </button>
          )}
        </div>

        {/* Prev / Next Controls */}
        {sortedImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-solen-off-white/90 text-solen-black border border-solen-stone/30 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-solen-black hover:text-solen-off-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-solen-off-white/90 text-solen-black border border-solen-stone/30 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-solen-black hover:text-solen-off-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Counter & Zoom hint */}
            <div className="pointer-events-none absolute bottom-3 right-4 flex items-center gap-3 font-ui text-[11px] uppercase tracking-[0.16em] text-solen-grey">
              <span>
                {activeIndex + 1} / {sortedImages.length}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Thumbnails — vertical column on desktop, horizontal strip on mobile */}
      {sortedImages.length > 1 && (
        <div
          className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:pb-0 lg:w-20"
          role="list"
          aria-label="Product thumbnails"
        >
          {sortedImages.map((img, i) => {
            const isActive = i === activeIndex
            const thumbFailed = failedIds[img.id]
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`View image ${i + 1} of ${sortedImages.length}: ${img.alt_text ?? productName}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative h-20 w-20 flex-shrink-0 overflow-hidden bg-solen-white border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black',
                  isActive
                    ? 'border-solen-black opacity-100'
                    : 'border-solen-stone/30 opacity-65 hover:opacity-100 hover:border-solen-charcoal'
                )}
              >
                {thumbFailed ? (
                  <span className="flex h-full w-full items-center justify-center font-ui text-[10px] text-solen-grey">
                    {i + 1}
                  </span>
                ) : (
                  <Image
                    src={img.url}
                    alt={img.alt_text ?? `${productName} view ${i + 1}`}
                    fill
                    onError={() => setFailedIds((prev) => ({ ...prev, [img.id]: true }))}
                    className="object-contain p-2"
                    sizes="80px"
                  />
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Full-screen Zoom Lightbox */}
      <Dialog.Root open={zoomOpen} onOpenChange={setZoomOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-solen-black/85 backdrop-blur-sm" />
          <Dialog.Content
            className="fixed inset-4 sm:inset-8 z-50 flex flex-col bg-solen-white p-4 sm:p-8 focus:outline-none"
            aria-describedby={undefined}
          >
            <div className="flex items-center justify-between pb-4 border-b border-solen-stone/25">
              <Dialog.Title className="font-editorial text-xl font-light text-solen-black">
                {productName}
              </Dialog.Title>
              <Dialog.Close
                className="p-2 font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
                aria-label="Close enlarged view"
              >
                Close
              </Dialog.Close>
            </div>

            <div className="relative flex-1 my-4 flex items-center justify-center overflow-hidden">
              {!activeFailed && (
                <Image
                  src={active.url}
                  alt={active.alt_text ?? productName}
                  fill
                  className="object-contain p-4"
                  sizes="95vw"
                />
              )}

              {sortedImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center bg-solen-off-white/90 text-solen-black border border-solen-stone/30 hover:bg-solen-black hover:text-solen-off-white transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center bg-solen-off-white/90 text-solen-black border border-solen-stone/30 hover:bg-solen-black hover:text-solen-off-white transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
