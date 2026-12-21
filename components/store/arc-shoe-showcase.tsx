'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { SHOWCASE_SHOES, type ShowcaseShoe } from '@/lib/data/showcase-shoes'
import { playShoeTransitionSound } from '@/lib/audio/scroll-sound'
import { useCart } from '@/lib/store/cart-context'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'

interface ArcShoeShowcaseProps {
  shoes?: ShowcaseShoe[]
}

type ViewportMode = 'mobile' | 'tablet' | 'desktop'

function getViewportMode(width: number): ViewportMode {
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

export function ArcShoeShowcase({ shoes = SHOWCASE_SHOES }: ArcShoeShowcaseProps) {
  const count = shoes.length
  const { addItem } = useCart()
  const containerRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [sizeError, setSizeError] = useState('')
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  // Continuous physics state (mutated inside rAF, zero React re-renders during motion)
  const positionRef = useRef(0)
  const velocityRef = useRef(0)
  const targetSnapRef = useRef<number | null>(null)
  const lastInputTimeRef = useRef(0)
  const activeIndexRef = useRef(0)
  const vpModeRef = useRef<ViewportMode>('desktop')
  const stageSizeRef = useRef({ width: 800, height: 600 })
  const soundEnabledRef = useRef(soundEnabled)

  // Pointer / touch drag state
  const isDraggingRef = useRef(false)
  const dragLastXRef = useRef(0)
  const dragLastYRef = useRef(0)
  const dragStartXRef = useRef(0)
  const dragMoveDistRef = useRef(0)
  const dragVelocityRef = useRef(0)
  const dragLastTimeRef = useRef(0)

  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  /**
   * Mathematically controlled sweeping diagonal arc:
   * - d < 0: enters from lower-left (x < 0, y > 0)
   * - d = 0: fixed center focal zone of the 63% right showcase (scale = 1.0, opacity = 1.0)
   * - d > 0: exits toward upper-right (x > 0, y < 0)
   * - Secondary shoes are 25-35% of focused width and 20-35% opacity, cleanly separated.
   */
  const applyDiagonalArcTransforms = useCallback(
    (progress: number, mode: ViewportMode) => {
      const { width: stageW, height: stageH } = stageSizeRef.current
      const maxVisibleDist = mode === 'mobile' ? 1.55 : mode === 'tablet' ? 1.9 : 2.35

      const spreadX =
        mode === 'mobile'
          ? stageW * 0.62
          : mode === 'tablet'
            ? stageW * 0.48
            : stageW * 0.44
      const linearX =
        mode === 'mobile'
          ? stageW * 0.1
          : mode === 'tablet'
            ? stageW * 0.08
            : stageW * 0.08
      const spreadY =
        mode === 'mobile'
          ? stageH * 0.42
          : mode === 'tablet'
            ? stageH * 0.34
            : stageH * 0.35
      const curveBend = stageH * 0.02

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i]
        if (!el) continue

        // Shortest signed circular distance in [-count/2, count/2]
        let d = (((i - progress) % count) + count) % count
        if (d > count / 2) d -= count

        const absD = Math.abs(d)

        // Smooth diagonal curved trajectory
        const x = Math.sin(d * 0.55) * spreadX + d * linearX
        const y = -Math.sin(d * 0.52) * spreadY + Math.pow(d, 2) * curveBend

        // Continuous C1 scale curve: 1.0 at focus -> ~0.32 at |d|=1 -> ~0.22 at |d|=2
        const focusWeight = Math.exp(-Math.pow(absD / 0.42, 2))
        const secondaryScale = Math.max(0.18, 0.32 * Math.pow(0.68, Math.max(0, absD - 1)))
        const scale = secondaryScale + (1 - secondaryScale) * focusWeight

        // Continuous opacity curve: 1.0 at focus -> 0.30 at |d|=1 -> fades smoothly to 0
        let baseOpacity = 0
        if (absD < maxVisibleDist) {
          baseOpacity =
            absD <= 1
              ? 0.3
              : Math.max(0, 0.3 * (1 - (absD - 1) / (maxVisibleDist - 1)))
        }
        const opacity = baseOpacity + (1 - baseOpacity) * Math.exp(-Math.pow(absD / 0.44, 2))

        const rotateY = -d * (mode === 'mobile' ? 12 : 11)
        const rotateZ = -d * 3
        const zIndex = Math.round(50 - absD * 12)

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1400px) rotateY(${rotateY.toFixed(1)}deg) rotateZ(${rotateZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(zIndex)
        el.style.pointerEvents = absD > maxVisibleDist - 0.15 ? 'none' : 'auto'
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
      }
    },
    [count]
  )

  const syncActiveShoe = useCallback(
    (pos: number, speed: number) => {
      const rounded = Math.round(pos)
      const wrapped = ((rounded % count) + count) % count
      if (wrapped !== activeIndexRef.current) {
        activeIndexRef.current = wrapped
        setActiveIndex(wrapped)
        setSelectedSize(null)
        setSizeError('')
        setAddedFeedback(false)
        playShoeTransitionSound(soundEnabledRef.current, Math.min(1.6, 0.8 + Math.abs(speed) * 6))
      }
    },
    [count]
  )

  // Responsive stage measurement & viewport tracking
  useEffect(() => {
    const stageEl = stageRef.current

    function updateMetrics() {
      const nextMode = getViewportMode(window.innerWidth)
      vpModeRef.current = nextMode
      if (stageEl) {
        stageSizeRef.current = {
          width: stageEl.clientWidth || 800,
          height: stageEl.clientHeight || 600,
        }
      }
      applyDiagonalArcTransforms(positionRef.current, nextMode)
    }

    updateMetrics()
    window.addEventListener('resize', updateMetrics)

    let observer: ResizeObserver | null = null
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateMetrics)
      observer.observe(stageEl)
    }

    return () => {
      window.removeEventListener('resize', updateMetrics)
      observer?.disconnect()
    }
  }, [applyDiagonalArcTransforms])

  // Continuous 60fps physics & inertia loop
  useEffect(() => {
    let rafId = 0
    let lastTime = performance.now()

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function tick(now: number) {
      const dtMs = Math.min(34, Math.max(4, now - lastTime))
      const dt = dtMs / 16.667
      lastTime = now

      if (!isDraggingRef.current) {
        if (targetSnapRef.current !== null) {
          const diff = targetSnapRef.current - positionRef.current
          if (prefersReduced || (Math.abs(diff) < 0.002 && Math.abs(velocityRef.current) < 0.002)) {
            positionRef.current = targetSnapRef.current
            velocityRef.current = 0
            targetSnapRef.current = null
          } else {
            positionRef.current += diff * Math.min(0.24, 0.14 * dt)
            velocityRef.current = 0
          }
        } else {
          positionRef.current += velocityRef.current * dt
          velocityRef.current *= Math.pow(0.91, dt)

          const timeSinceInput = now - lastInputTimeRef.current
          if (timeSinceInput > 90 && Math.abs(velocityRef.current) < 0.055) {
            const nearest = Math.round(positionRef.current)
            const diff = nearest - positionRef.current
            velocityRef.current += diff * 0.022 * dt
            velocityRef.current *= Math.pow(0.8, dt)

            if (Math.abs(diff) < 0.0015 && Math.abs(velocityRef.current) < 0.0015) {
              positionRef.current = nearest
              velocityRef.current = 0
            }
          }
        }
      }

      applyDiagonalArcTransforms(positionRef.current, vpModeRef.current)
      syncActiveShoe(positionRef.current, velocityRef.current)

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [applyDiagonalArcTransforms, syncActiveShoe])

  // Velocity-responsive wheel listener scoped to the right-side shoe stage
  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    function onWheel(e: WheelEvent) {
      // On mobile/tablet, only intercept explicit horizontal gestures so vertical page scroll stays natural
      if (vpModeRef.current !== 'desktop' && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) {
        return
      }

      e.preventDefault()

      const modeMultiplier = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? 400 : 1
      const rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      const deltaPx = rawDelta * modeMultiplier
      if (Math.abs(deltaPx) < 0.5) return

      targetSnapRef.current = null
      lastInputTimeRef.current = performance.now()

      positionRef.current += deltaPx * 0.0014

      const impulse = deltaPx * 0.0012
      if (velocityRef.current !== 0 && Math.sign(impulse) !== Math.sign(velocityRef.current)) {
        velocityRef.current *= 0.22
      }
      velocityRef.current = Math.max(-0.28, Math.min(0.28, velocityRef.current + impulse))
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const stepToTarget = useCallback((delta: number) => {
    const base =
      targetSnapRef.current !== null ? targetSnapRef.current : Math.round(positionRef.current)
    targetSnapRef.current = base + delta
    velocityRef.current = 0
  }, [])

  // Keyboard navigation
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        stepToTarget(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        stepToTarget(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stepToTarget])

  // Pointer / Touch drag on stage along diagonal axis
  function handlePointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest('[data-arc-control="true"]')) return
    isDraggingRef.current = true
    targetSnapRef.current = null
    velocityRef.current = 0
    dragStartXRef.current = e.clientX
    dragLastXRef.current = e.clientX
    dragLastYRef.current = e.clientY
    dragMoveDistRef.current = 0
    dragVelocityRef.current = 0
    dragLastTimeRef.current = performance.now()
    lastInputTimeRef.current = performance.now()
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDraggingRef.current) return
    const now = performance.now()
    const dx = e.clientX - dragLastXRef.current
    const dy = e.clientY - dragLastYRef.current
    const dt = Math.max(4, now - dragLastTimeRef.current)
    dragLastXRef.current = e.clientX
    dragLastYRef.current = e.clientY
    dragLastTimeRef.current = now
    dragMoveDistRef.current = Math.abs(e.clientX - dragStartXRef.current)

    const projected = dx - dy * 0.45
    const dragScale = vpModeRef.current === 'mobile' ? 175 : 280
    const deltaPos = -projected / dragScale
    positionRef.current += deltaPos
    dragVelocityRef.current = (deltaPos / dt) * 16.667
    lastInputTimeRef.current = now
  }

  function handlePointerUp() {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    lastInputTimeRef.current = performance.now()
    velocityRef.current = Math.max(-0.5, Math.min(0.5, dragVelocityRef.current * 0.85))
    dragVelocityRef.current = 0
  }

  function handleShoeClick(index: number) {
    if (dragMoveDistRef.current > 8) return
    const currentRounded = Math.round(positionRef.current)
    const currentWrapped = ((currentRounded % count) + count) % count
    let diff = (((index - currentWrapped) % count) + count) % count
    if (diff > count / 2) diff -= count
    if (diff === 0) return
    targetSnapRef.current = currentRounded + diff
    velocityRef.current = 0
  }

  const activeShoe = shoes[activeIndex] ?? shoes[0]

  function handleAddToBag() {
    if (!selectedSize) {
      setSizeError('Please select a shoe size.')
      return
    }
    setSizeError('')
    addItem({
      id: `${activeShoe.id}-${selectedSize}`,
      product_id: activeShoe.id,
      variant_id: `${activeShoe.id}-${selectedSize}`,
      quantity: 1,
      product: {
        id: activeShoe.id,
        name: activeShoe.name,
        slug: activeShoe.slug,
        description: activeShoe.description,
        short_description: activeShoe.description,
        price: activeShoe.numericPrice,
        compare_at_price: null,
        cost_price: null,
        sku: activeShoe.id.toUpperCase(),
        category_id: null,
        is_active: true,
        is_featured: true,
        stock_quantity: 10,
        weight_grams: null,
        material: null,
        care_instructions: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        images: [{ url: activeShoe.image }],
      } as unknown as Parameters<typeof addItem>[0]['product'],
      variant: {
        id: `${activeShoe.id}-${selectedSize}`,
        product_id: activeShoe.id,
        size: selectedSize,
        color: null,
        sku: `${activeShoe.id.toUpperCase()}-${selectedSize.replace(/\s+/g, '')}`,
        price_override: null,
        stock_quantity: 10,
        is_active: true,
      },
    })
    setAddedFeedback(true)
    window.dispatchEvent(new Event('thriftkicks:open-cart'))
    setTimeout(() => setAddedFeedback(false), 1600)
  }

  return (
    <section
      ref={containerRef}
      aria-label="THRIFTKICKS Interactive Diagonal Shoe Showcase"
      className="relative flex min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] w-full select-none flex-col justify-between overflow-hidden bg-solen-off-white"
    >
      {/* Subtle studio ambient glow centered behind the right-side focal shoe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_46%,rgba(255,255,255,0.85)_0%,rgba(247,245,242,0)_48%)]"
      />

      {/* Main Split Composition: 37% Left Info Panel / 63% Right Shoe Showcase */}
      <div className="relative z-10 grid w-full flex-1 min-h-0 grid-cols-1 items-center gap-6 px-5 pt-4 pb-2 sm:px-8 lg:grid-cols-[minmax(0,37fr)_minmax(0,63fr)] lg:gap-0 lg:px-0 lg:py-0">
        {/* LEFT SIDE (37% desktop, bottom on mobile/tablet): Luxury Product Information Panel */}
        <div
          className="order-2 lg:order-1 relative z-20 flex w-full min-w-0 flex-col justify-center pb-4 lg:pb-0 lg:pl-10 xl:pl-16 lg:pr-8"
          data-arc-control="true"
        >
          <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none min-w-0">
            <div key={activeShoe.id} className="tk-page-enter min-w-0" aria-live="polite">
              <span className="block font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
                {activeShoe.collection}
              </span>

              <h1 className="mt-2 font-editorial text-[clamp(1.85rem,3vw,3.1rem)] font-light leading-[1.08] tracking-tight text-solen-black break-words">
                {activeShoe.name}
              </h1>

              <p className="mt-2.5 font-ui text-base font-medium tracking-wide text-solen-black">
                {activeShoe.price}
              </p>

              <p className="mt-3.5 font-ui text-sm leading-relaxed text-solen-charcoal">
                {activeShoe.description}
              </p>
            </div>

            {/* Interactive Size Selector */}
            <div className="mt-5 border-t border-solen-stone/35 pt-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
                  Select Size
                </span>
                <span className="font-ui text-xs text-solen-grey">
                  {selectedSize ?? 'Choose UK size'}
                </span>
              </div>

              <div
                className="grid grid-cols-5 gap-1.5 sm:gap-2"
                role="radiogroup"
                aria-label={`Select size for ${activeShoe.name}`}
              >
                {activeShoe.sizes.map((sizeObj) => {
                  const isSelected = selectedSize === sizeObj.label
                  return (
                    <button
                      key={sizeObj.label}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={!sizeObj.inStock}
                      onClick={() => {
                        setSelectedSize(isSelected ? null : sizeObj.label)
                        setSizeError('')
                      }}
                      className={cn(
                        'h-10 min-w-0 w-full rounded-[2px] border px-1 font-ui text-[11px] sm:text-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black',
                        isSelected
                          ? 'border-solen-black bg-solen-black text-solen-off-white font-medium'
                          : 'border-solen-stone/60 bg-solen-white/80 text-solen-black hover:border-solen-black',
                        !sizeObj.inStock &&
                          'cursor-not-allowed opacity-35 line-through hover:border-solen-stone/60'
                      )}
                    >
                      {sizeObj.label}
                    </button>
                  )
                })}
              </div>

              {sizeError && (
                <p className="mt-2 font-ui text-xs text-red-700" role="alert">
                  {sizeError}
                </p>
              )}
            </div>

            {/* Add to Bag CTA */}
            <div className="mt-5">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleAddToBag}
                className="w-full"
              >
                {addedFeedback ? 'Added to Bag' : 'Add to Bag'}
              </Button>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE (63% desktop, top on mobile/tablet): Dedicated Focal Zone + Sweeping Diagonal Arc */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="order-1 lg:order-2 relative flex h-[270px] sm:h-[340px] lg:h-full w-full min-w-0 items-center justify-center overflow-hidden touch-pan-y"
        >
          {shoes.map((shoe, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={shoe.id}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                type="button"
                onClick={() => handleShoeClick(idx)}
                aria-label={`${shoe.name}${isActive ? ' (focused)' : ''}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'absolute flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black',
                  'w-[clamp(220px,54vw,300px)] sm:w-[clamp(280px,42vw,360px)] lg:w-[clamp(320px,31vw,460px)]',
                  isActive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                )}
                style={{ willChange: 'transform, opacity' }}
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={shoe.image}
                    alt={shoe.alt}
                    fill
                    priority={idx === 0 || idx === 1 || idx === count - 1}
                    draggable={false}
                    className="object-contain pointer-events-none"
                    sizes="(max-width: 640px) 300px, (max-width: 1024px) 360px, 460px"
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom Minimal Navigation & Audio Bar */}
      <div
        className="relative z-20 mx-auto flex w-full items-center justify-between px-5 pb-5 pt-2 sm:px-8 lg:px-10 xl:px-16 lg:pb-6"
        data-arc-control="true"
      >
        <div className="flex items-center gap-4">
          <span className="font-ui text-[10px] uppercase tracking-[0.22em] text-solen-grey tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <span className="hidden sm:inline font-ui text-[10px] uppercase tracking-[0.2em] text-solen-grey">
            Scroll or Drag Arc
          </span>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Select shoe">
          {shoes.map((shoe, idx) => (
            <button
              key={shoe.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Focus ${shoe.name}`}
              onClick={() => handleShoeClick(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black',
                idx === activeIndex
                  ? 'w-6 bg-solen-black'
                  : 'w-1.5 bg-solen-stone hover:bg-solen-charcoal'
              )}
            />
          ))}
        </div>

        {/* Prev / Next + Sound Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepToTarget(-1)}
            aria-label="Previous shoe"
            className="flex h-8 w-8 items-center justify-center border border-solen-stone/50 text-solen-black hover:border-solen-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => stepToTarget(1)}
            aria-label="Next shoe"
            className="flex h-8 w-8 items-center justify-center border border-solen-stone/50 text-solen-black hover:border-solen-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled
              setSoundEnabled(next)
              if (next) playShoeTransitionSound(true, 1)
            }}
            aria-label={soundEnabled ? 'Mute scroll sound' : 'Enable scroll sound'}
            aria-pressed={soundEnabled}
            className="ml-1 flex h-8 items-center gap-1.5 border border-solen-stone/50 px-2.5 font-ui text-[10px] uppercase tracking-[0.16em] text-solen-charcoal hover:border-solen-black hover:text-solen-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
          >
            {soundEnabled ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M23 9l-6 6M17 9l6 6" />
              </svg>
            )}
            <span className="hidden md:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
