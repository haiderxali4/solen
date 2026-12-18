import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How THRIFTKICKS handles and protects customer information.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="bg-solen-off-white px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <span className="font-ui text-[11px] uppercase tracking-[0.24em] text-solen-grey">
          Legal
        </span>
        <h1 className="mt-4 font-editorial text-4xl font-light text-solen-black sm:text-5xl">
          Privacy Policy
        </h1>

        <div className="mt-10 space-y-6 border-t border-solen-stone/30 pt-8 font-ui text-sm leading-relaxed text-solen-charcoal">
          <p>
            THRIFTKICKS collects only the information required to process your orders, manage your account, and communicate essential order updates.
          </p>
          <p>
            Payment transactions processed through Safepay are handled on secure payment infrastructure. THRIFTKICKS never stores raw payment card credentials.
          </p>
        </div>
      </div>
    </div>
  )
}
