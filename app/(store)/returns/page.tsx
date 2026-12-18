import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Returns & Exchanges — SOLĒN',
  description: 'Return and size exchange policy for SOLĒN footwear.',
  alternates: { canonical: '/returns' },
}

export default function ReturnsPage() {
  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          Client Care
        </span>
        <h1 className="mt-4 font-editorial text-4xl font-light text-solen-black sm:text-5xl">
          Returns &amp; Exchanges
        </h1>

        <div className="mt-10 space-y-6 border-t border-solen-stone/30 pt-8 font-ui text-sm leading-relaxed text-solen-charcoal">
          <p>
            Unworn footwear in its original condition and packaging is eligible for return or size exchange.
          </p>
          <p>
            Please try on footwear on a clean indoor surface to preserve the outsole until you are certain of the fit.
          </p>
          <p>
            For assistance with a return or exchange, visit{' '}
            <Link href="/contact" className="underline underline-offset-4 text-solen-black">
              Contact
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
