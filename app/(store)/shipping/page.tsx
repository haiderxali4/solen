import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Shipping — SOLĒN',
  description: 'Shipping and delivery information for SOLĒN orders.',
  alternates: { canonical: '/shipping' },
}

export default function ShippingPage() {
  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          Client Care
        </span>
        <h1 className="mt-4 font-editorial text-4xl font-light text-solen-black sm:text-5xl">
          Shipping
        </h1>

        <div className="mt-10 space-y-6 border-t border-solen-stone/30 pt-8 font-ui text-sm leading-relaxed text-solen-charcoal">
          <p>
            All confirmed orders are prepared for dispatch with tracking details provided upon shipment.
          </p>
          <p>
            Shipping rates and delivery options are calculated and displayed clearly at checkout prior to order confirmation.
          </p>
          <p>
            You can review the status of your order at any time in your{' '}
            <Link href="/account" className="underline underline-offset-4 text-solen-black">
              Account
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
