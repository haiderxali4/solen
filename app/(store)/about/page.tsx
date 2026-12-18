import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'About',
  description: 'The THRIFTKICKS design philosophy and approach to modern streetwear footwear.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          About THRIFTKICKS
        </span>
        <h1 className="mt-4 font-editorial text-4xl font-light leading-tight text-solen-black sm:text-5xl lg:text-6xl">
          Defined by Every Step.
        </h1>

        <div className="mt-10 space-y-6 font-ui text-base leading-relaxed text-solen-charcoal">
          <p>
            THRIFTKICKS is an independent sneaker and streetwear footwear label built around restraint, proportion, and permanence. Every silhouette is edited down to what matters: clean lines, balanced weight, and surfaces that age with character.
          </p>
          <p>
            Rather than chasing seasonal noise, we focus on a considered catalog of silhouettes designed to anchor a contemporary wardrobe—from structured formal profiles to relaxed everyday pairs.
          </p>
          <p>
            Our digital storefront reflects the same philosophy: generous space, clear presentation, and direct access to every detail before you choose your pair.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-4 border-t border-solen-stone/30 pt-10">
          <Button size="lg" asChild>
            <Link href="/shop">Explore Footwear</Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <Link href="/collections">View Collections</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
