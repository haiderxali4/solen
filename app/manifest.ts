import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'THRIFTKICKS — Curated Sneakers & Streetwear Footwear',
    short_name: 'THRIFTKICKS',
    description: 'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5F2',
    theme_color: '#0A0A0A',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/brand/thriftkicks-mark.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  }
}
