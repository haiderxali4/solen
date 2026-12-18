import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'THRIFTKICKS — Curated Sneakers & Streetwear Footwear', template: '%s | THRIFTKICKS' },
  description: 'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
  keywords: ['streetwear footwear', 'curated sneakers', 'minimalist sneakers', 'THRIFTKICKS'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'THRIFTKICKS',
    title: 'THRIFTKICKS — Curated Sneakers & Streetwear Footwear',
    description: 'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'THRIFTKICKS — Curated Sneakers & Streetwear Footwear',
    description: 'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
