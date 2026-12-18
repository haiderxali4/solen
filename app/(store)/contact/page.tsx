import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Contact — SOLĒN',
  description: 'Client care and inquiries for SOLĒN.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          Client Care
        </span>
        <h1 className="mt-4 font-editorial text-4xl font-light text-solen-black sm:text-5xl">
          Contact
        </h1>

        <p className="mt-6 font-ui text-base leading-relaxed text-solen-charcoal">
          For order assistance, sizing guidance, or general inquiries, reach our client care team or review your order status directly from your account.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-solen-stone/30 pt-10 sm:grid-cols-2">
          <div>
            <h2 className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
              Orders &amp; Sizing
            </h2>
            <p className="mt-2 font-ui text-sm text-solen-charcoal leading-relaxed">
              Manage existing orders, view tracking updates, and update your saved addresses in your account portal.
            </p>
            <Link
              href="/account"
              className="mt-3 inline-block font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4"
            >
              Go to Account
            </Link>
          </div>

          <div>
            <h2 className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
              Policies
            </h2>
            <p className="mt-2 font-ui text-sm text-solen-charcoal leading-relaxed">
              Review dispatch timelines and exchange procedures before placing your order.
            </p>
            <div className="mt-3 flex gap-5">
              <Link
                href="/shipping"
                className="font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4"
              >
                Shipping
              </Link>
              <Link
                href="/returns"
                className="font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4"
              >
                Returns
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
