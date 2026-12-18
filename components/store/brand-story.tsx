import React from 'react'
import Link from 'next/link'

export function BrandStory() {
  return (
    <section className="bg-solen-off-white py-20 lg:py-28 px-4 sm:px-6 lg:px-10 border-t border-solen-stone/30">
      <div className="mx-auto max-w-4xl text-center">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          The Philosophy
        </span>
        <h2 className="mt-5 font-editorial text-3xl font-light leading-snug text-solen-black sm:text-4xl lg:text-5xl">
          Form stripped of excess. Footwear designed to anchor the wardrobe rather than compete with it.
        </h2>
        <p className="mx-auto mt-6 max-w-xl font-ui text-sm leading-relaxed text-solen-charcoal">
          THRIFTKICKS approaches footwear as quiet architecture—balancing clean lines, neutral tones, and tactile surfaces in every release.
        </p>
        <div className="mt-8">
          <Link
            href="/about"
            className="font-ui text-xs uppercase tracking-[0.18em] text-solen-black underline underline-offset-8 hover:text-solen-charcoal transition-colors"
          >
            Read Our Story
          </Link>
        </div>
      </div>
    </section>
  )
}
