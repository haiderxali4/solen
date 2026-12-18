'use client'

import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { gsap } from 'gsap'
import { Button } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

export default function OrderConfirmationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId') || 'N/A'
  const checkRef = useRef<SVGPathElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    if (!checkRef.current || !circleRef.current) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      gsap.set(circleRef.current, { scale: 1 })
      gsap.set(checkRef.current, { strokeDashoffset: 0 })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.from(circleRef.current, {
        scale: 0,
        duration: 0.45,
        ease: 'back.out(1.7)',
      }).from(
        checkRef.current,
        {
          strokeDashoffset: 100,
          duration: 0.7,
          ease: 'power2.inOut',
        },
        '-=0.15'
      )
    })

    return () => ctx.revert()
  }, [])

  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-xl text-center">
        <div className="mb-8 flex justify-center">
          <svg width="96" height="96" viewBox="0 0 120 120" aria-hidden="true">
            <circle
              ref={circleRef}
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#0A0A0A"
              strokeWidth="3"
            />
            <path
              ref={checkRef}
              d="M 35 60 L 50 75 L 85 40"
              fill="none"
              stroke="#0A0A0A"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="100"
              strokeDashoffset="100"
            />
          </svg>
        </div>

        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          Order Reference #{orderId}
        </span>
        <h1 className="mt-3 font-editorial text-4xl font-light text-solen-black sm:text-5xl">
          Order Confirmed
        </h1>
        <p className="mt-4 font-ui text-sm leading-relaxed text-solen-charcoal">
          Thank you for your order. A confirmation has been prepared with your order details.
        </p>

        <div className="mt-8 border border-solen-stone/30 bg-solen-white p-6 text-left">
          <p className="font-ui text-sm text-solen-charcoal">
            We&apos;ve recorded your order and will prepare it for dispatch.
          </p>
          <p className="mt-2 font-ui text-xs text-solen-grey">
            Estimated delivery: 5–7 business days.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            onClick={() => router.push('/shop')}
            variant="primary"
            size="lg"
            className="sm:min-w-[200px]"
          >
            Continue Shopping
          </Button>
          {orderId !== 'N/A' && (
            <Button
              onClick={() => router.push(`/orders/${orderId}`)}
              variant="secondary"
              size="lg"
              className="sm:min-w-[200px]"
            >
              View Order Details
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
