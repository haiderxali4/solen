import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'SOLĒN — Crafted for the deliberate.', template: '%s | SOLĒN' },
  description: 'Premium footwear crafted for those who move with intention.',
  keywords: ['premium footwear', 'luxury shoes', 'SOLEN'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'SOLĒN',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
